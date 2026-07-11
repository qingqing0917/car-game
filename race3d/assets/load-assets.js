import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { ASSETS } from './manifest.js';

export async function loadRequired(loaders, onProgress = () => {}) {
  const entries = Object.entries(loaders);
  let completed = 0;
  onProgress(0);
  const values = await Promise.all(entries.map(async ([key, load]) => {
    try {
      return await load();
    } catch (error) {
      throw new Error(`${key}: ${error.message}`);
    } finally {
      completed += 1;
      onProgress(completed / entries.length);
    }
  }));
  return Object.fromEntries(entries.map(([key], index) => [key, values[index]]));
}

function configureTexture(texture, { color = false, repeat = [1, 1] } = {}) {
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(...repeat);
  texture.anisotropy = 8;
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

let sourceAssetsPromise;

function loadSourceAssets(onProgress) {
  if (sourceAssetsPromise) {
    onProgress(1);
    return sourceAssetsPromise;
  }
  const gltfLoader = new GLTFLoader();
  const textureLoader = new THREE.TextureLoader();
  const rgbeLoader = new RGBELoader();
  sourceAssetsPromise = loadRequired({
    playerCar: () => gltfLoader.loadAsync(ASSETS.playerCar.url),
    opponentCar: () => gltfLoader.loadAsync(ASSETS.opponentCar.url),
    daylight: () => rgbeLoader.loadAsync(ASSETS.daylight.url),
    asphaltDiffuse: () => textureLoader.loadAsync(ASSETS.asphaltDiffuse.url),
    asphaltNormal: () => textureLoader.loadAsync(ASSETS.asphaltNormal.url),
    asphaltRoughness: () => textureLoader.loadAsync(ASSETS.asphaltRoughness.url),
  }, onProgress).then((loaded) => ({
    ...loaded,
    textures: {
      diffuse: configureTexture(loaded.asphaltDiffuse, { color: true, repeat: [2, 80] }),
      normal: configureTexture(loaded.asphaltNormal, { repeat: [2, 80] }),
      roughness: configureTexture(loaded.asphaltRoughness, { repeat: [2, 80] }),
    },
  })).catch((error) => {
    sourceAssetsPromise = undefined;
    throw error;
  });
  return sourceAssetsPromise;
}

export async function loadRaceAssets(renderer, onProgress = () => {}) {
  const loaded = await loadSourceAssets(onProgress);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const environment = pmrem.fromEquirectangular(loaded.daylight).texture;
  loaded.daylight.mapping = THREE.EquirectangularReflectionMapping;
  pmrem.dispose();
  let disposed = false;

  return {
    playerModel: loaded.playerCar.scene,
    opponentModel: loaded.opponentCar.scene,
    environment,
    background: loaded.daylight,
    textures: loaded.textures,
    dispose() {
      if (disposed) return;
      disposed = true;
      environment.dispose();
    },
  };
}
