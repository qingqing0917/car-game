import { describe, expect, it } from 'vitest';
import { FIXED_STEP, MAX_FRAME_DELTA, QUALITY } from '../../race3d/config.js';

describe('race configuration', () => {
  it('uses a bounded fixed-step simulation', () => {
    expect(FIXED_STEP).toBeCloseTo(1 / 60);
    expect(MAX_FRAME_DELTA).toBe(0.1);
    expect(QUALITY.high.pixelRatioCap).toBe(2);
  });
});
