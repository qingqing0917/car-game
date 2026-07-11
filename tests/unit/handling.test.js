import { describe, expect, it } from 'vitest';
import { computeHandling } from '../../race3d/vehicle/handling.js';

const state = {
  forwardSpeed: 40,
  lateralSpeed: 8,
  yawRate: 0,
  onRoad: true,
  nitro: 1,
};

describe('arcade handling', () => {
  it('reduces steering at high speed', () => {
    const slow = computeHandling(
      { ...state, forwardSpeed: 10 },
      { throttle: 1, steer: 1, brake: 0, nitro: false },
      0.25,
    );
    const fast = computeHandling(
      { ...state, forwardSpeed: 70 },
      { throttle: 1, steer: 1, brake: 0, nitro: false },
      0.25,
    );
    expect(Math.abs(fast.yawRate)).toBeLessThan(Math.abs(slow.yawRate));
  });

  it('retains more lateral velocity while brake-drifting', () => {
    const grip = computeHandling(
      state,
      { throttle: 1, steer: 1, brake: 0, nitro: false },
      1 / 60,
    );
    const drift = computeHandling(
      state,
      { throttle: 0, steer: 1, brake: 1, nitro: false },
      1 / 60,
    );
    expect(Math.abs(drift.lateralSpeed)).toBeGreaterThan(Math.abs(grip.lateralSpeed));
    expect(drift.drifting).toBe(true);
  });

  it('consumes nitro without exceeding the speed cap', () => {
    const next = computeHandling(
      { ...state, forwardSpeed: 82 },
      { throttle: 1, steer: 0, brake: 0, nitro: true },
      1,
    );
    expect(next.forwardSpeed).toBeLessThanOrEqual(88);
    expect(next.nitro).toBeLessThan(1);
  });
});
