import { describe, expect, it } from 'vitest';
import { ASSETS } from '../../race3d/assets/manifest.js';

describe('race asset manifest', () => {
  it('defines local URLs and license metadata for every required asset', () => {
    for (const asset of Object.values(ASSETS)) {
      expect(asset.url).toMatch(/^\/assets\/race3d\//);
      expect(asset.license).toMatch(/CC0|CC-BY-4\.0/);
      expect(asset.source).toMatch(/^https:\/\//);
    }
  });

  it('provides wheel-node adapters for the player model', () => {
    expect(ASSETS.playerCar.wheels).toEqual([
      'WheelFrontL',
      'WheelFrontR',
      'WheelRearL',
      'WheelRearR',
    ]);
  });

  it('does not use a plant atlas as a tileable terrain texture', () => {
    expect(Object.values(ASSETS).map((asset) => asset.source)).not.toContain(
      'https://polyhaven.com/a/grass_medium_01',
    );
  });
});
