import { describe, expect, it } from 'vitest';
import { cameraTargets } from '../../race3d/camera/chase-camera.js';

describe('chase camera targets', () => {
  it('widens FOV for speed and nitro without exceeding the cap', () => {
    expect(cameraTargets({
      speed: 0,
      steer: 0,
      drifting: false,
      nitroActive: false,
    }).fov).toBe(54);
    expect(cameraTargets({
      speed: 88,
      steer: 0,
      drifting: false,
      nitroActive: true,
    }).fov).toBeLessThanOrEqual(72);
  });

  it('moves toward the outside of a drift', () => {
    const target = cameraTargets({
      speed: 55,
      steer: 1,
      drifting: true,
      nitroActive: false,
    });
    expect(target.lateral).toBeLessThan(0);
  });
});
