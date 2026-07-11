import * as THREE from 'three';
import { clamp, damp } from '../math.js';

export function cameraTargets({ speed, steer, drifting, nitroActive }) {
  const ratio = clamp(speed / 76, 0, 1);
  return {
    fov: Math.min(72, 54 + ratio * 10 + (nitroActive ? 6 : 0)),
    distance: 7.8 + ratio * 1.4,
    height: 2.65 + ratio * 0.35,
    lateral: drifting ? -steer * 1.3 : -steer * 0.28,
  };
}

export function createChaseCamera(camera, collisionRoot) {
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const desired = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  const dampedLook = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  let impactStrength = 0;
  let impactPhase = 0;

  function update(telemetry, input, dt) {
    const targets = cameraTargets({ ...telemetry, steer: input.steer });
    forward.set(0, 0, -1).applyQuaternion(telemetry.rotation).normalize();
    right.set(1, 0, 0).applyQuaternion(telemetry.rotation).normalize();
    lookTarget.copy(telemetry.position).addScaledVector(forward, 3.2).add(new THREE.Vector3(0, 1.05, 0));
    desired.copy(telemetry.position)
      .addScaledVector(forward, -targets.distance)
      .addScaledVector(right, targets.lateral)
      .add(new THREE.Vector3(0, targets.height, 0));

    if (collisionRoot) {
      const direction = desired.clone().sub(lookTarget);
      const distance = direction.length();
      raycaster.set(lookTarget, direction.normalize());
      raycaster.far = distance;
      const hit = raycaster.intersectObject(collisionRoot, true)[0];
      if (hit) desired.copy(lookTarget).addScaledVector(direction, Math.max(1.2, hit.distance - 0.35));
    }

    const alpha = 1 - Math.exp(-5.8 * dt);
    camera.position.lerp(desired, alpha);
    dampedLook.lerp(lookTarget, 1 - Math.exp(-8.5 * dt));
    impactPhase += dt * 36;
    impactStrength = damp(impactStrength, 0, 7, dt);
    camera.position.x += Math.sin(impactPhase) * impactStrength * 0.08;
    camera.position.y += Math.cos(impactPhase * 1.3) * impactStrength * 0.045;
    camera.fov = damp(camera.fov, targets.fov, 5.5, dt);
    camera.updateProjectionMatrix();
    camera.lookAt(dampedLook);
  }

  return {
    update,
    impact(strength) { impactStrength = Math.max(impactStrength, clamp(strength, 0, 1)); },
    dispose() { impactStrength = 0; },
  };
}
