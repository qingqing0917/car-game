import RAPIER from '@dimforge/rapier3d-compat';
import {
  FIXED_STEP,
  MAX_CATCH_UP_STEPS,
  MAX_FRAME_DELTA,
} from '../config.js';

export async function createPhysicsWorld() {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  let accumulator = 0;
  let disposed = false;

  return {
    RAPIER,
    world,
    step(frameDelta, beforeStep) {
      if (disposed) return;
      accumulator += Math.min(frameDelta, MAX_FRAME_DELTA);
      let steps = 0;
      while (accumulator >= FIXED_STEP && steps < MAX_CATCH_UP_STEPS) {
        beforeStep(FIXED_STEP);
        world.timestep = FIXED_STEP;
        world.step();
        accumulator -= FIXED_STEP;
        steps += 1;
      }
      if (steps === MAX_CATCH_UP_STEPS) accumulator = 0;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      world.free();
      accumulator = 0;
    },
  };
}
