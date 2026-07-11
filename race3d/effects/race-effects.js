import * as THREE from 'three';

function createPuffPool(scene, count) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(32, 32, 3, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,0.9)');
  gradient.addColorStop(0.38, 'rgba(255,255,255,0.58)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  const pool = [];
  for (let index = 0; index < count; index += 1) {
    const material = new THREE.SpriteMaterial({
      color: 0xd7dce0,
      map: texture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.visible = false;
    sprite.userData = { age: 0, life: 0, velocity: new THREE.Vector3() };
    scene.add(sprite);
    pool.push(sprite);
  }
  let cursor = 0;
  return {
    emit(position, color, size, velocity) {
      const sprite = pool[cursor];
      cursor = (cursor + 1) % pool.length;
      sprite.position.copy(position);
      sprite.material.color.set(color);
      sprite.material.opacity = 0.64;
      sprite.scale.setScalar(size);
      sprite.visible = true;
      Object.assign(sprite.userData, { age: 0, life: 1.05 });
      sprite.userData.velocity.copy(velocity);
    },
    update(dt) {
      for (const sprite of pool) {
        if (!sprite.visible) continue;
        sprite.userData.age += dt;
        const ratio = sprite.userData.age / sprite.userData.life;
        if (ratio >= 1) { sprite.visible = false; sprite.material.opacity = 0; continue; }
        sprite.position.addScaledVector(sprite.userData.velocity, dt);
        sprite.material.opacity = (1 - ratio) * 0.62;
        sprite.scale.multiplyScalar(1 + dt * 1.35);
      }
    },
    activeCount: () => pool.filter((sprite) => sprite.visible).length,
    dispose() {
      for (const sprite of pool) { sprite.material.dispose(); sprite.removeFromParent(); }
      texture.dispose();
    },
  };
}

function createSkidPool(scene, count = 80) {
  const geometry = new THREE.PlaneGeometry(0.24, 1.25);
  const material = new THREE.MeshBasicMaterial({ color: 0x151515, transparent: true, opacity: 0.38, depthWrite: false });
  const marks = Array.from({ length: count }, () => {
    const mark = new THREE.Mesh(geometry, material);
    mark.rotation.x = -Math.PI / 2;
    mark.visible = false;
    scene.add(mark);
    return mark;
  });
  let cursor = 0;
  return {
    emit(position, yaw) {
      const mark = marks[cursor];
      cursor = (cursor + 1) % marks.length;
      mark.position.copy(position);
      mark.position.y += 0.045;
      mark.rotation.z = yaw;
      mark.visible = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      marks.forEach((mark) => mark.removeFromParent());
    },
  };
}

export function createRaceEffects(scene, overlay, quality) {
  const puffs = createPuffPool(scene, quality.particles);
  const skids = createSkidPool(scene);
  let smokeTimer = 0;
  let skidTimer = 0;

  return {
    update({ player, steer }, dt) {
      smokeTimer -= dt;
      skidTimer -= dt;
      const velocity = new THREE.Vector3(steer * 0.35, 0.75, 0.2);
      if ((player.drifting || !player.onRoad) && smokeTimer <= 0) {
        puffs.emit(
          player.position.clone().add(new THREE.Vector3(0, 0.25, 0)),
          player.onRoad ? 0xd8dde0 : 0xb78a55,
          player.onRoad ? 0.65 : 0.85,
          velocity,
        );
        smokeTimer = player.onRoad ? 0.045 : 0.07;
      }
      if (player.drifting && skidTimer <= 0) {
        const yaw = new THREE.Euler().setFromQuaternion(player.rotation, 'YXZ').y;
        skids.emit(player.position.clone().add(new THREE.Vector3(-0.72, 0, 0.85)), yaw);
        skids.emit(player.position.clone().add(new THREE.Vector3(0.72, 0, 0.85)), yaw);
        skidTimer = 0.05;
      }
      puffs.update(dt);
      overlay.style.setProperty('--speed', Math.min(1, player.speed / 76).toFixed(3));
      overlay.style.setProperty('--nitro', player.nitroActive ? '1' : '0');
      overlay.parentElement.dataset.surface = player.onRoad ? 'road' : 'offroad';
    },
    impact(strength) { overlay.style.setProperty('--impact', String(Math.min(1, strength))); },
    activeCount: () => puffs.activeCount(),
    dispose() { puffs.dispose(); skids.dispose(); },
  };
}
