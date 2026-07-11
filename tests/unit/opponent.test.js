import { describe, expect, it } from 'vitest';
import { decideOpponentInput } from '../../race3d/ai/opponent.js';

describe('opponent controller', () => {
  it('brakes for a sharp turn while above target speed', () => {
    const input = decideOpponentInput({
      speed: 62,
      lateralOffset: 0,
      headingError: 0.35,
      curvatureAhead: 0.8,
      stuckSeconds: 0,
    });
    expect(input.brake).toBeGreaterThan(0);
    expect(input.throttle).toBeLessThan(0.5);
  });

  it('steers toward the racing line and recovers when stuck', () => {
    expect(decideOpponentInput({
      speed: 40,
      lateralOffset: 3,
      headingError: 0,
      curvatureAhead: 0,
      stuckSeconds: 0,
    }).steer).toBeGreaterThan(0);
    expect(decideOpponentInput({
      speed: 0,
      lateralOffset: 0,
      headingError: 0,
      curvatureAhead: 0,
      stuckSeconds: 2,
    }).brake).toBe(1);
  });
});
