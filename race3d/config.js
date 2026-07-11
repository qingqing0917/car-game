export const FIXED_STEP = 1 / 60;
export const MAX_FRAME_DELTA = 0.1;
export const MAX_CATCH_UP_STEPS = 5;
export const TRACK_WIDTH = 11;

export const RACE3D_ROUTE = Object.freeze({
  player: 'porsche',
  opponent: 'gtr',
  map: 'race',
});

export const QUALITY = Object.freeze({
  high: { pixelRatioCap: 2, shadowMapSize: 2048, particles: 240 },
  medium: { pixelRatioCap: 1.5, shadowMapSize: 1024, particles: 140 },
  low: { pixelRatioCap: 1, shadowMapSize: 512, particles: 72 },
});
