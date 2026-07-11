import { describe, expect, it } from 'vitest';
import { createTrackSamples, locateOnTrack } from '../../race3d/track/definition.js';

describe('track definition', () => {
  it('creates a readable road and locates its center', () => {
    const samples = createTrackSamples(240);
    expect(samples.length).toBe(241);
    expect(samples.at(-1).distance).toBeGreaterThan(1600);

    const located = locateOnTrack(samples[80].center, samples, 80);
    expect(located.index).toBe(80);
    expect(Math.abs(located.lateralOffset)).toBeLessThan(0.01);
  });
});
