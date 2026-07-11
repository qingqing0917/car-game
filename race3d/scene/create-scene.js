import * as THREE from 'three';

export function createScene({ mount, quality, onContextLost, onContextRestored }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb9d4e7);
  scene.fog = new THREE.FogExp2(0xb9c9cf, 0.0018);

  const camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.1, 2400);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: import.meta.env.DEV,
  });
  renderer.domElement.dataset.race3d = '';
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.pixelRatioCap));
  mount.appendChild(renderer.domElement);

  const hemisphere = new THREE.HemisphereLight(0xcbe7ff, 0x52633e, 1.35);
  scene.add(hemisphere);
  const sun = new THREE.DirectionalLight(0xfff1d2, 3.2);
  sun.position.set(-90, 135, 70);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(quality.shadowMapSize);
  Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 1, far: 420 });
  sun.shadow.bias = -0.00015;
  scene.add(sun, sun.target);

  const resize = () => {
    const width = Math.max(1, mount.clientWidth || 1280);
    const height = Math.max(1, mount.clientHeight || 720);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(mount);
  resize();

  const lost = (event) => { event.preventDefault(); onContextLost?.(); };
  const restored = () => onContextRestored?.();
  renderer.domElement.addEventListener('webglcontextlost', lost);
  renderer.domElement.addEventListener('webglcontextrestored', restored);
  let disposed = false;

  return {
    scene,
    camera,
    renderer,
    sun,
    render() { if (!disposed) renderer.render(scene, camera); },
    dispose() {
      if (disposed) return;
      disposed = true;
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      renderer.domElement.removeEventListener('webglcontextrestored', restored);
      renderer.dispose();
      renderer.domElement.remove();
      scene.clear();
    },
  };
}
