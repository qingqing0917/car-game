import { describe, expect, it } from 'vitest';
import { loadRequired } from '../../race3d/assets/load-assets.js';

describe('required asset loading', () => {
  it('reports monotonic progress and rejects with the asset key', async () => {
    const progress = [];
    const loaders = {
      good: () => Promise.resolve('ok'),
      bad: () => Promise.reject(new Error('404')),
    };
    await expect(loadRequired(
      loaders,
      (value) => progress.push(value),
    )).rejects.toThrow('bad: 404');
    expect(progress[0]).toBeGreaterThanOrEqual(0);
    expect(progress.at(-1)).toBeLessThanOrEqual(1);
    expect(progress).toEqual([...progress].sort((a, b) => a - b));
  });
});
