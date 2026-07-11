import * as THREE from 'three';
import { clamp } from '../math.js';

export function decideOpponentInput(state) {
  if (state.stuckSeconds > 1.5) {
    return { throttle: 0, brake: 1, steer: 0, nitro: false, reverse: true };
  }

  const targetSpeed = 70 - Math.abs(state.curvatureAhead) * 34;
  const brake = state.speed > targetSpeed + 4
    ? clamp((state.speed - targetSpeed) / 20, 0, 1)
    : 0;
  return {
    throttle: brake ? 0.2 : 0.82,
    brake,
    steer: clamp(state.headingError * 1.8 + state.lateralOffset * 0.12, -1, 1),
    nitro: Math.abs(state.curvatureAhead) < 0.12 && state.speed > 45,
    reverse: false,
  };
}

export function createOpponentController(samples) {
  let stuckSeconds = 0;
  const forward = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  return {
    update(dt, location, telemetry) {
      stuckSeconds = telemetry.speed < 1.2 ? stuckSeconds + dt : 0;
      const ahead = samples[Math.min(samples.length - 1, location.index + 12)];
      const rotation = telemetry.rotation;
      forward.set(0, 0, -1).applyQuaternion(rotation).normalize();
      const cross = forward.clone().cross(location.tangent);
      const headingError = Math.atan2(cross.dot(up), forward.dot(location.tangent));
      const curvatureCross = location.tangent.clone().cross(ahead.tangent);
      const curvatureAhead = Math.asin(clamp(curvatureCross.y, -1, 1));
      return decideOpponentInput({
        speed: telemetry.speed,
        lateralOffset: location.lateralOffset,
        headingError,
        curvatureAhead,
        stuckSeconds,
      });
    },
    dispose() { stuckSeconds = 0; },
  };
}
