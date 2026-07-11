# 3D Race Scene Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a desktop-first Three.js race vertical slice with one daylight track, a player sports car, an AI opponent, continuous steering, drifting, nitro, and integration with the existing reward flow.

**Architecture:** Keep the current garage, save data, rewards, and showroom scripts intact. Load the new ES-module race through a small classic-script bridge; the race session owns Three.js, Rapier, input, rendering, audio, and cleanup, then emits a plain result object back to `game.js`.

**Tech Stack:** Three.js 0.185.1, Rapier 3D Compat 0.19.3, Vite 6.4.3, Vitest 4.1.10, Playwright 1.61.1, glTF/GLB, Web Audio API.

---

## Execution Notes

- Design source: `docs/superpowers/specs/2026-07-10-3d-race-scene-design.md`.
- The current directory has no Git metadata. Do not run `git init` without user approval. Each commit step below is an exact checkpoint to run only after the original repository metadata is restored; otherwise record the checkpoint as skipped for that reason.
- Network access is required in Tasks 1 and 2 for packages and licensed assets.
- The first 3D route is enabled only for player `porsche`, opponent `gtr`, and map `race`. Other combinations continue using the existing race during the vertical-slice phase.

## File Map

Create:

- `package.json`: dependencies and verification scripts.
- `vite.config.js`: static app development/build configuration.
- `playwright.config.js`: desktop browser and local server configuration.
- `race3d/bridge.js`: exposes the ES-module session promise to classic `game.js`.
- `race3d/config.js`: immutable race constants and quality settings.
- `race3d/math.js`: damping and scalar helpers.
- `race3d/track/definition.js`: control points, sampled racing line, and nearest-sample lookup.
- `race3d/track/build-track.js`: road, terrain, guardrails, props, and Rapier colliders.
- `race3d/physics/world.js`: Rapier initialization, fixed-step world, and disposal.
- `race3d/vehicle/handling.js`: pure arcade handling calculations.
- `race3d/vehicle/create-vehicle.js`: rigid body, visual model binding, and wheel transforms.
- `race3d/ai/opponent.js`: pure AI decisions and runtime controller.
- `race3d/input/keyboard.js`: continuous keyboard state.
- `race3d/scene/create-scene.js`: renderer, environment, lights, fog, resize, and context events.
- `race3d/assets/manifest.js`: asset metadata, URLs, model adapters, and licenses.
- `race3d/assets/load-assets.js`: glTF, HDR, and texture loading with progress.
- `race3d/camera/chase-camera.js`: damped chase, drift, nitro, and impact response.
- `race3d/effects/race-effects.js`: tire smoke, dust, skid marks, and speed overlay state.
- `race3d/audio/race-audio.js`: layered engine, wind, tire, collision, and opponent audio.
- `race3d/hud/race-hud.js`: speed, position, progress, nitro, loading, and errors.
- `race3d/progress.js`: finish ordering and result creation.
- `race3d/session.js`: lifecycle coordinator and public `startRace3D` API.
- `race3d/race3d.css`: canvas, loading, HUD, and speed feedback styles.
- `assets/race3d/LICENSES.md`: asset origins, versions, authors, and licenses.
- `tests/unit/*.test.js`: pure behavior and lifecycle tests.
- `tests/e2e/race3d.spec.js`: canvas, controls, HUD, resource, and reward flow tests.

Modify:

- `index.html:35`: replace the legacy race markup with a 3D mount plus fallback legacy container, load the bridge, and link race CSS.
- `game.js:450`: select the 3D route for the approved car/map combination.
- `game.js:1083`: add the 3D start adapter and shared result settlement.
- `game.js:1383`: route legacy and 3D completion through one settlement function.
- `game.js:1549`: prevent legacy input handlers from acting while a 3D session owns input.
- `style.css:250`: scope legacy race styles under `.legacy-race-active`.
- `README.md:5`: replace direct-file instructions with Vite commands and document controls.

## Non-Goals For This Plan

Do not add multiple 3D tracks, night or rain variants, police pursuits, open-world navigation, multiplayer, mobile/touch controls, detachable or deforming body damage, or background music. Do not migrate additional garage vehicles. These remain behind the daylight vertical-slice acceptance gate.

### Task 1: Add module and test tooling

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `playwright.config.js`
- Create: `tests/unit/config.test.js`
- Create: `race3d/config.js`

- [ ] **Step 1: Write the failing configuration test**

```js
// tests/unit/config.test.js
import { describe, expect, it } from 'vitest';
import { FIXED_STEP, MAX_FRAME_DELTA, QUALITY } from '../../race3d/config.js';

describe('race configuration', () => {
  it('uses a bounded fixed-step simulation', () => {
    expect(FIXED_STEP).toBeCloseTo(1 / 60);
    expect(MAX_FRAME_DELTA).toBe(0.1);
    expect(QUALITY.high.pixelRatioCap).toBe(2);
  });
});
```

- [ ] **Step 2: Add package and runner configuration**

```json
{
  "name": "car-game",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "verify": "npm run test && npm run build && npm run test:e2e"
  },
  "dependencies": {
    "@dimforge/rapier3d-compat": "0.19.3",
    "three": "0.185.1"
  },
  "devDependencies": {
    "@playwright/test": "1.61.1",
    "vite": "6.4.3",
    "vitest": "4.1.10"
  }
}
```

```js
// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [copyLegacyRuntime()],
  server: { host: '127.0.0.1', port: 4173 },
  build: { target: 'es2022' },
  test: { environment: 'node', include: ['tests/unit/**/*.test.js'] },
});
```

Define `copyLegacyRuntime()` above the config using `node:fs/promises`; its `closeBundle` hook copies `cars.js`, `game.js`, `f40-3d.js`, `vendor/three.min.js`, and the complete `assets/` directory into matching `dist/` paths. This preserves classic-script and dynamic image URLs in the production build.

```js
// playwright.config.js
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://127.0.0.1:4173', viewport: { width: 1440, height: 900 } },
  webServer: { command: 'npm run dev -- --port 4173', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
});
```

- [ ] **Step 3: Install dependencies and verify the test fails for the missing config module**

Run: `npm install`

Then run: `npm test -- tests/unit/config.test.js`

Expected: Vitest fails because `race3d/config.js` does not exist.

- [ ] **Step 4: Add the minimal immutable configuration**

```js
// race3d/config.js
export const FIXED_STEP = 1 / 60;
export const MAX_FRAME_DELTA = 0.1;
export const MAX_CATCH_UP_STEPS = 5;
export const TRACK_WIDTH = 11;
export const RACE3D_ROUTE = Object.freeze({ player: 'porsche', opponent: 'gtr', map: 'race' });
export const QUALITY = Object.freeze({
  high: { pixelRatioCap: 2, shadowMapSize: 2048, particles: 240 },
  medium: { pixelRatioCap: 1.5, shadowMapSize: 1024, particles: 140 },
  low: { pixelRatioCap: 1, shadowMapSize: 512, particles: 72 },
});
```

- [ ] **Step 5: Run unit tests and build**

Run: `npm test -- tests/unit/config.test.js`

Then run: `npm run build`

Expected: one test passes and Vite builds without errors.

- [ ] **Step 6: Commit the tooling checkpoint when Git is available**

```bash
git add package.json package-lock.json vite.config.js playwright.config.js race3d/config.js tests/unit/config.test.js
git commit -m "build: add 3d race module tooling"
```

### Task 2: Acquire and verify licensed visual assets

**Files:**
- Create: `assets/race3d/vehicles/player-car.glb`
- Create: `assets/race3d/vehicles/opponent-car.glb`
- Create: `assets/race3d/environment/daylight.hdr`
- Create: `assets/race3d/textures/asphalt-diffuse.jpg`
- Create: `assets/race3d/textures/asphalt-normal.jpg`
- Create: `assets/race3d/textures/asphalt-roughness.jpg`
- Create: `assets/race3d/LICENSES.md`
- Create: `race3d/assets/manifest.js`
- Create: `tests/unit/asset-manifest.test.js`

- [ ] **Step 1: Write the failing manifest test**

```js
// tests/unit/asset-manifest.test.js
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
    expect(ASSETS.playerCar.wheels).toEqual(['WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR']);
  });
});
```

- [ ] **Step 2: Run the test to verify the manifest is absent**

Run: `npm test -- tests/unit/asset-manifest.test.js`

Expected: FAIL because `race3d/assets/manifest.js` does not exist.

- [ ] **Step 3: Download pinned vehicle assets and CC0 environment textures**

```bash
mkdir -p assets/race3d/vehicles assets/race3d/environment assets/race3d/textures
curl -L 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/2bac6f8c57bf471df0d2a1e8a8ec023c7801dddf/Models/CarConcept/glTF-Binary/CarConcept.glb' -o assets/race3d/vehicles/player-car.glb
curl -L 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/2bac6f8c57bf471df0d2a1e8a8ec023c7801dddf/Models/ToyCar/glTF-Binary/ToyCar.glb' -o assets/race3d/vehicles/opponent-car.glb
curl -L 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kloofendal_48d_partly_cloudy_puresky_1k.hdr' -o assets/race3d/environment/daylight.hdr
curl -L 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/aerial_asphalt_01/aerial_asphalt_01_diff_1k.jpg' -o assets/race3d/textures/asphalt-diffuse.jpg
curl -L 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/aerial_asphalt_01/aerial_asphalt_01_nor_gl_1k.jpg' -o assets/race3d/textures/asphalt-normal.jpg
curl -L 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/aerial_asphalt_01/aerial_asphalt_01_rough_1k.jpg' -o assets/race3d/textures/asphalt-roughness.jpg
```

- [ ] **Step 4: Verify pinned hashes and file types**

Run: `git hash-object assets/race3d/vehicles/player-car.glb assets/race3d/vehicles/opponent-car.glb`

Expected lines:

```text
c0f38c989a78cc4ba63253b5338705e0afb0142f
6b3eaab83218894ab27bcf48fcc9a0f7a04be45e
```

Run: `md5 assets/race3d/environment/daylight.hdr assets/race3d/textures/asphalt-diffuse.jpg assets/race3d/textures/asphalt-normal.jpg assets/race3d/textures/asphalt-roughness.jpg`

Expected hashes in order: `c69498687e876bf68d2a8b8a62234eb9`, `b41fc0114556f15fe59b260cf0978b89`, `4e57698a025ec6734d5d4fd025b4dfe9`, `086103ec0d34b82ba2def2d3584da8ed`.

- [ ] **Step 5: Add the asset manifest**

```js
// race3d/assets/manifest.js
const KH = 'https://github.com/KhronosGroup/glTF-Sample-Assets';
const PH = 'https://polyhaven.com';
export const ASSETS = Object.freeze({
  playerCar: { url: '/assets/race3d/vehicles/player-car.glb', source: `${KH}/tree/2bac6f8c57bf471df0d2a1e8a8ec023c7801dddf/Models/CarConcept`, license: 'CC-BY-4.0', scale: 0.92, wheels: ['WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR'] },
  opponentCar: { url: '/assets/race3d/vehicles/opponent-car.glb', source: `${KH}/tree/2bac6f8c57bf471df0d2a1e8a8ec023c7801dddf/Models/ToyCar`, license: 'CC0-1.0', scale: 0.86, wheels: [] },
  daylight: { url: '/assets/race3d/environment/daylight.hdr', source: `${PH}/a/kloofendal_48d_partly_cloudy_puresky`, license: 'CC0-1.0' },
  asphaltDiffuse: { url: '/assets/race3d/textures/asphalt-diffuse.jpg', source: `${PH}/a/aerial_asphalt_01`, license: 'CC0-1.0' },
  asphaltNormal: { url: '/assets/race3d/textures/asphalt-normal.jpg', source: `${PH}/a/aerial_asphalt_01`, license: 'CC0-1.0' },
  asphaltRoughness: { url: '/assets/race3d/textures/asphalt-roughness.jpg', source: `${PH}/a/aerial_asphalt_01`, license: 'CC0-1.0' },
});
```

- [ ] **Step 6: Record exact attribution**

Write `assets/race3d/LICENSES.md` with Car Concept author Eric Chadwick/Darmstadt Graphics Group under CC BY 4.0, Toy Car authors Guido Odendahl and Eric Chadwick under CC0 1.0, and both Poly Haven assets under CC0 1.0. Include the exact source URLs from the manifest and the download date `2026-07-10`.

- [ ] **Step 7: Run the manifest test**

Run: `npm test -- tests/unit/asset-manifest.test.js`

Expected: both tests pass.

- [ ] **Step 8: Commit the licensed assets checkpoint when Git is available**

```bash
git add assets/race3d race3d/assets/manifest.js tests/unit/asset-manifest.test.js
git commit -m "assets: add licensed 3d race prototype assets"
```

### Task 3: Build pure track sampling and race progress

**Files:**
- Create: `race3d/math.js`
- Create: `race3d/track/definition.js`
- Create: `race3d/progress.js`
- Create: `tests/unit/track-definition.test.js`
- Create: `tests/unit/progress.test.js`

- [ ] **Step 1: Write failing tests for track location and finish ordering**

```js
// tests/unit/track-definition.test.js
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
```

```js
// tests/unit/progress.test.js
import { describe, expect, it } from 'vitest';
import { createRaceResult, racePosition } from '../../race3d/progress.js';

describe('race progress', () => {
  it('orders racers by finish time before progress', () => {
    expect(racePosition({ finished: true, finishTime: 95 }, { finished: true, finishTime: 96 })).toBe(1);
  });
  it('emits a plain integration result', () => {
    expect(createRaceResult({ finished: true, finishTime: 95 }, { finished: false, progress: 0.9 })).toEqual({ youWin: true, playerFinishTime: 95, opponentFinishTime: null, completed: true });
  });
});
```

- [ ] **Step 2: Run tests and verify missing-module failures**

Run: `npm test -- tests/unit/track-definition.test.js tests/unit/progress.test.js`

Expected: FAIL because the track and progress modules do not exist.

- [ ] **Step 3: Implement a fixed daylight sprint definition**

Use `THREE.CatmullRomCurve3` with control points `(0,0,0)`, `(0,2,-180)`, `(80,5,-360)`, `(-50,9,-560)`, `(-150,12,-760)`, `(-40,8,-980)`, `(120,4,-1200)`, `(65,2,-1420)`, and `(0,0,-1660)`. Sample the curve by arc length, derive tangent and horizontal right vectors, accumulate distance, and export `createTrackSamples(count = 240)`.

Implement `locateOnTrack(position, samples, hintIndex)` by searching the range `hintIndex - 12` through `hintIndex + 20`, selecting the smallest squared distance, and returning `{ index, progress, lateralOffset, center, tangent, right }`. If no hint is supplied, search all samples.

- [ ] **Step 4: Implement result helpers**

```js
// race3d/progress.js
export function racePosition(player, opponent) {
  if (player.finished && opponent.finished) return player.finishTime <= opponent.finishTime ? 1 : 2;
  if (player.finished) return 1;
  if (opponent.finished) return 2;
  return player.progress >= opponent.progress ? 1 : 2;
}

export function createRaceResult(player, opponent) {
  return {
    youWin: racePosition(player, opponent) === 1,
    playerFinishTime: player.finished ? player.finishTime : null,
    opponentFinishTime: opponent.finished ? opponent.finishTime : null,
    completed: Boolean(player.finished || opponent.finished),
  };
}
```

- [ ] **Step 5: Run the focused tests**

Run: `npm test -- tests/unit/track-definition.test.js tests/unit/progress.test.js`

Expected: all four tests pass.

- [ ] **Step 6: Commit the domain checkpoint when Git is available**

```bash
git add race3d/math.js race3d/track/definition.js race3d/progress.js tests/unit/track-definition.test.js tests/unit/progress.test.js
git commit -m "feat: define 3d sprint track and race progress"
```

### Task 4: Implement arcade handling and Rapier vehicle motion

**Files:**
- Create: `race3d/vehicle/handling.js`
- Create: `race3d/physics/world.js`
- Create: `race3d/vehicle/create-vehicle.js`
- Create: `tests/unit/handling.test.js`

- [ ] **Step 1: Write failing handling tests**

```js
// tests/unit/handling.test.js
import { describe, expect, it } from 'vitest';
import { computeHandling } from '../../race3d/vehicle/handling.js';

const state = { forwardSpeed: 40, lateralSpeed: 8, yawRate: 0, onRoad: true, nitro: 1 };

describe('arcade handling', () => {
  it('reduces steering at high speed', () => {
    const slow = computeHandling({ ...state, forwardSpeed: 10 }, { throttle: 1, steer: 1, brake: 0, nitro: false }, 0.25);
    const fast = computeHandling({ ...state, forwardSpeed: 70 }, { throttle: 1, steer: 1, brake: 0, nitro: false }, 0.25);
    expect(Math.abs(fast.yawRate)).toBeLessThan(Math.abs(slow.yawRate));
  });
  it('retains more lateral velocity while brake-drifting', () => {
    const grip = computeHandling(state, { throttle: 1, steer: 1, brake: 0, nitro: false }, 1 / 60);
    const drift = computeHandling(state, { throttle: 0, steer: 1, brake: 1, nitro: false }, 1 / 60);
    expect(Math.abs(drift.lateralSpeed)).toBeGreaterThan(Math.abs(grip.lateralSpeed));
    expect(drift.drifting).toBe(true);
  });
  it('consumes nitro without exceeding the speed cap', () => {
    const next = computeHandling({ ...state, forwardSpeed: 82 }, { throttle: 1, steer: 0, brake: 0, nitro: true }, 1);
    expect(next.forwardSpeed).toBeLessThanOrEqual(88);
    expect(next.nitro).toBeLessThan(1);
  });
});
```

- [ ] **Step 2: Run the test and verify the module is missing**

Run: `npm test -- tests/unit/handling.test.js`

Expected: FAIL because `race3d/vehicle/handling.js` does not exist.

- [ ] **Step 3: Implement the pure handling calculation**

```js
// race3d/vehicle/handling.js
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const approach = (value, target, rate, dt) => value + clamp(target - value, -rate * dt, rate * dt);

export function computeHandling(state, input, dt) {
  const speedRatio = clamp(Math.abs(state.forwardSpeed) / 80, 0, 1);
  const steeringAuthority = 1 - speedRatio * 0.62;
  const drifting = Math.abs(input.steer) > 0.35 && input.brake > 0.2 && state.forwardSpeed > 18;
  const grip = state.onRoad ? (drifting ? 1.35 : 5.8) : 2.2;
  const drag = state.onRoad ? 0.9 : 3.4;
  const drive = input.throttle * 22 - input.brake * 30;
  const nitroActive = input.nitro && state.nitro > 0.02 && state.forwardSpeed > 20;
  const targetSpeed = clamp(state.forwardSpeed + (drive + (nitroActive ? 18 : 0) - drag) * dt, -12, nitroActive ? 88 : 76);
  return {
    forwardSpeed: targetSpeed,
    lateralSpeed: approach(state.lateralSpeed, 0, grip * Math.max(1, Math.abs(state.lateralSpeed)), dt),
    yawRate: approach(state.yawRate, -input.steer * steeringAuthority * (drifting ? 1.7 : 1.15), 4.5, dt),
    nitro: clamp(state.nitro + (nitroActive ? -0.32 : 0.055) * dt, 0, 1),
    drifting,
    nitroActive,
  };
}
```

- [ ] **Step 4: Run the handling tests**

Run: `npm test -- tests/unit/handling.test.js`

Expected: all three tests pass.

- [ ] **Step 5: Add the Rapier fixed-step wrapper**

```js
// race3d/physics/world.js
import RAPIER from '@dimforge/rapier3d-compat';
import { FIXED_STEP, MAX_CATCH_UP_STEPS, MAX_FRAME_DELTA } from '../config.js';

export async function createPhysicsWorld() {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  let accumulator = 0;
  return {
    RAPIER,
    world,
    step(frameDelta, beforeStep) {
      accumulator += Math.min(frameDelta, MAX_FRAME_DELTA);
      let steps = 0;
      while (accumulator >= FIXED_STEP && steps < MAX_CATCH_UP_STEPS) {
        beforeStep(FIXED_STEP);
        world.timestep = FIXED_STEP;
        world.step();
        accumulator -= FIXED_STEP;
        steps += 1;
      }
    },
    dispose() { world.free(); accumulator = 0; },
  };
}
```

- [ ] **Step 6: Bind a visual car to a constrained dynamic body**

In `create-vehicle.js`, create a dynamic body with linear damping `0.2`, angular damping `2.5`, rotations enabled only around Y, and a rounded cuboid collider sized to the normalized model bounds. On each fixed step, convert body velocity to forward/lateral components, call `computeHandling`, write the resulting horizontal velocity and yaw rate back to Rapier, and apply a downward force while airborne. Sync the model group after physics; rotate named CarConcept wheel nodes by traveled distance and steer the front wheels.

Public API:

```js
export function createVehicle({ RAPIER, world, model, adapter, start, tuning }) {
  return {
    update(input, dt, trackLocation) {},
    syncVisual() {},
    impact(strength) {},
    getTelemetry() { return { speed: 0, drifting: false, nitro: 1, nitroActive: false, position: null }; },
    dispose() {},
  };
}
```

- [ ] **Step 7: Run unit tests and a production build**

Run: `npm test -- tests/unit/handling.test.js`

Then run: `npm run build`

Expected: handling tests pass and Vite resolves Rapier successfully.

- [ ] **Step 8: Commit the physics checkpoint when Git is available**

```bash
git add race3d/vehicle race3d/physics tests/unit/handling.test.js
git commit -m "feat: add arcade vehicle physics"
```

### Task 5: Implement opponent decisions and keyboard input

**Files:**
- Create: `race3d/ai/opponent.js`
- Create: `race3d/input/keyboard.js`
- Create: `tests/unit/opponent.test.js`

- [ ] **Step 1: Write the failing AI tests**

```js
// tests/unit/opponent.test.js
import { describe, expect, it } from 'vitest';
import { decideOpponentInput } from '../../race3d/ai/opponent.js';

describe('opponent controller', () => {
  it('brakes for a sharp turn while above target speed', () => {
    const input = decideOpponentInput({ speed: 62, lateralOffset: 0, headingError: 0.35, curvatureAhead: 0.8, stuckSeconds: 0 });
    expect(input.brake).toBeGreaterThan(0);
    expect(input.throttle).toBeLessThan(0.5);
  });
  it('steers toward the racing line and recovers when stuck', () => {
    expect(decideOpponentInput({ speed: 40, lateralOffset: 3, headingError: 0, curvatureAhead: 0, stuckSeconds: 0 }).steer).toBeGreaterThan(0);
    expect(decideOpponentInput({ speed: 0, lateralOffset: 0, headingError: 0, curvatureAhead: 0, stuckSeconds: 2 }).brake).toBe(1);
  });
});
```

- [ ] **Step 2: Run the AI tests and verify failure**

Run: `npm test -- tests/unit/opponent.test.js`

Expected: FAIL because `race3d/ai/opponent.js` does not exist.

- [ ] **Step 3: Implement deterministic AI decisions**

```js
// race3d/ai/opponent.js
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export function decideOpponentInput(s) {
  if (s.stuckSeconds > 1.5) return { throttle: 0, brake: 1, steer: 0, nitro: false, reverse: true };
  const targetSpeed = 70 - Math.abs(s.curvatureAhead) * 34;
  const brake = s.speed > targetSpeed + 4 ? clamp((s.speed - targetSpeed) / 20, 0, 1) : 0;
  return {
    throttle: brake ? 0.2 : 0.82,
    brake,
    steer: clamp(s.headingError * 1.8 + s.lateralOffset * 0.12, -1, 1),
    nitro: Math.abs(s.curvatureAhead) < 0.12 && s.speed > 45,
    reverse: false,
  };
}
```

- [ ] **Step 4: Implement keyboard ownership and cleanup**

```js
// race3d/input/keyboard.js
export function createKeyboardInput(target = window) {
  const keys = new Set();
  const prevent = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);
  const down = (e) => { keys.add(e.code); if (prevent.has(e.code)) e.preventDefault(); };
  const up = (e) => keys.delete(e.code);
  const blur = () => keys.clear();
  target.addEventListener('keydown', down);
  target.addEventListener('keyup', up);
  target.addEventListener('blur', blur);
  return {
    read: () => ({
      throttle: keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0,
      brake: keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0,
      steer: (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) - (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0),
      nitro: keys.has('Space'),
    }),
    dispose() { target.removeEventListener('keydown', down); target.removeEventListener('keyup', up); target.removeEventListener('blur', blur); keys.clear(); },
  };
}
```

- [ ] **Step 5: Run AI tests**

Run: `npm test -- tests/unit/opponent.test.js`

Expected: both tests pass.

- [ ] **Step 6: Commit the control checkpoint when Git is available**

```bash
git add race3d/ai race3d/input tests/unit/opponent.test.js
git commit -m "feat: add race input and opponent decisions"
```

### Task 6: Create the Three.js scene, asset loader, and daylight track

**Files:**
- Create: `race3d/assets/load-assets.js`
- Create: `race3d/scene/create-scene.js`
- Create: `race3d/track/build-track.js`
- Create: `tests/unit/asset-loader.test.js`

- [ ] **Step 1: Write a failing loader test for progress and required failures**

```js
// tests/unit/asset-loader.test.js
import { describe, expect, it, vi } from 'vitest';
import { loadRequired } from '../../race3d/assets/load-assets.js';

describe('required asset loading', () => {
  it('reports monotonic progress and rejects with the asset key', async () => {
    const progress = [];
    const loaders = { good: () => Promise.resolve('ok'), bad: () => Promise.reject(new Error('404')) };
    await expect(loadRequired(loaders, (value) => progress.push(value))).rejects.toThrow('bad: 404');
    expect(progress[0]).toBeGreaterThanOrEqual(0);
    expect(progress.at(-1)).toBeLessThanOrEqual(1);
  });
});
```

- [ ] **Step 2: Run the loader test and verify failure**

Run: `npm test -- tests/unit/asset-loader.test.js`

Expected: FAIL because the loader module is absent.

- [ ] **Step 3: Implement required loading and typed Three.js loaders**

Implement `loadRequired(loaders, onProgress)` with `Promise.all`, completed-count progress, and errors wrapped as `${key}: ${error.message}`. Implement `loadRaceAssets(renderer, onProgress)` with `GLTFLoader`, `RGBELoader`, and `TextureLoader`; use `PMREMGenerator` for the HDR environment, configure asphalt textures with repeat wrapping and sRGB only for diffuse, and return cloned player/opponent scenes plus textures and a `dispose()` function.

- [ ] **Step 4: Create the daylight renderer**

```js
// core settings inside race3d/scene/create-scene.js
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
scene.background = new THREE.Color(0xb9d4e7);
scene.fog = new THREE.FogExp2(0xb9c9cf, 0.0018);
```

Add a directional sun with a bounded shadow camera, a hemisphere fallback light, resize handling with the quality pixel-ratio cap, `webglcontextlost`/`webglcontextrestored` callbacks, and an idempotent `dispose()`.

- [ ] **Step 5: Build road geometry and static colliders**

For each adjacent sample pair, create left and right road vertices using `TRACK_WIDTH / 2`, UVs based on accumulated distance, and triangle indices. Use the asphalt maps in one `MeshStandardMaterial`. Build terrain as broad green strips outside the road, guardrails from instanced posts and rails, and restrained trees/utility poles from instanced primitive geometry.

Create one fixed Rapier cuboid collider per four sample intervals, aligned to the average tangent and slightly overlapping its neighbors. Create guardrail cuboids at both road edges. Return `{ group, samples, dispose }`.

- [ ] **Step 6: Run loader test and production build**

Run: `npm test -- tests/unit/asset-loader.test.js`

Then run: `npm run build`

Expected: loader test passes and Three.js example loaders bundle without errors.

- [ ] **Step 7: Commit the scene checkpoint when Git is available**

```bash
git add race3d/assets/load-assets.js race3d/scene race3d/track/build-track.js tests/unit/asset-loader.test.js
git commit -m "feat: render daylight 3d race track"
```

### Task 7: Add chase camera, feedback effects, and layered audio

**Files:**
- Create: `race3d/camera/chase-camera.js`
- Create: `race3d/effects/race-effects.js`
- Create: `race3d/audio/race-audio.js`
- Create: `tests/unit/chase-camera.test.js`

- [ ] **Step 1: Write failing tests for damped camera targets**

```js
// tests/unit/chase-camera.test.js
import { describe, expect, it } from 'vitest';
import { cameraTargets } from '../../race3d/camera/chase-camera.js';

describe('chase camera targets', () => {
  it('widens FOV for speed and nitro without exceeding the cap', () => {
    expect(cameraTargets({ speed: 0, steer: 0, drifting: false, nitroActive: false }).fov).toBe(54);
    expect(cameraTargets({ speed: 88, steer: 0, drifting: false, nitroActive: true }).fov).toBeLessThanOrEqual(72);
  });
  it('moves toward the outside of a drift', () => {
    const target = cameraTargets({ speed: 55, steer: 1, drifting: true, nitroActive: false });
    expect(target.lateral).toBeLessThan(0);
  });
});
```

- [ ] **Step 2: Run the camera tests and verify failure**

Run: `npm test -- tests/unit/chase-camera.test.js`

Expected: FAIL because the camera module does not exist.

- [ ] **Step 3: Implement camera target math and runtime damping**

```js
// pure target exported by race3d/camera/chase-camera.js
export function cameraTargets({ speed, steer, drifting, nitroActive }) {
  const ratio = Math.max(0, Math.min(1, speed / 76));
  return {
    fov: Math.min(72, 54 + ratio * 10 + (nitroActive ? 6 : 0)),
    distance: 7.8 + ratio * 1.4,
    height: 2.65 + ratio * 0.35,
    lateral: drifting ? -steer * 1.3 : -steer * 0.28,
  };
}
```

Add `createChaseCamera(camera)` that damps position, look target, and FOV with exponential smoothing; ray-casts from the vehicle toward the desired camera point and shortens distance before track/guardrail intersections; and exposes `impact(strength)` with a decaying single impulse.

- [ ] **Step 4: Implement pooled visual feedback**

`createRaceEffects(scene, overlay, quality)` owns fixed-size pools for smoke/dust sprites and skid-mark meshes. Emit smoke only while drifting, dust only while off-road, and skid marks at no more than 20 pairs per second. Recycle oldest entries. Set overlay CSS variables `--speed`, `--nitro`, and `--impact`; do not allocate DOM nodes inside the frame loop.

- [ ] **Step 5: Implement layered Web Audio feedback**

`createRaceAudio(audioContext)` creates low and mid engine oscillators, a filtered noise buffer for intake/wind, tire-noise gain, impact one-shots synthesized into reusable `AudioBuffer`s, and a `PannerNode` for the opponent. Map RPM to oscillator frequency and load to gain, ramp all parameters over at least 30 ms, suspend on tab hide, and stop/disconnect every node in `dispose()`.

Required API:

```js
return {
  resume,
  updatePlayer({ rpm, load, speed, slip, offRoad, nitroActive }) {},
  updateOpponent({ rpm, load, relativePosition }) {},
  impact(strength) {},
  dispose() {},
};
```

- [ ] **Step 6: Run camera tests and build**

Run: `npm test -- tests/unit/chase-camera.test.js`

Then run: `npm run build`

Expected: both camera tests pass and audio/effects modules compile.

- [ ] **Step 7: Commit the feedback checkpoint when Git is available**

```bash
git add race3d/camera race3d/effects race3d/audio tests/unit/chase-camera.test.js
git commit -m "feat: add race camera effects and audio"
```

### Task 8: Orchestrate the race session and HUD lifecycle

**Files:**
- Create: `race3d/hud/race-hud.js`
- Create: `race3d/session.js`
- Create: `race3d/race3d.css`
- Create: `tests/unit/session-lifecycle.test.js`

- [ ] **Step 1: Write a failing lifecycle test**

```js
// tests/unit/session-lifecycle.test.js
import { describe, expect, it, vi } from 'vitest';
import { createDisposalStack } from '../../race3d/session.js';

describe('race session lifecycle', () => {
  it('disposes resources once in reverse ownership order', () => {
    const calls = [];
    const stack = createDisposalStack();
    stack.use({ dispose: () => calls.push('first') });
    stack.use({ dispose: () => calls.push('second') });
    stack.dispose();
    stack.dispose();
    expect(calls).toEqual(['second', 'first']);
  });
});
```

- [ ] **Step 2: Run the lifecycle test and verify failure**

Run: `npm test -- tests/unit/session-lifecycle.test.js`

Expected: FAIL because `race3d/session.js` does not exist.

- [ ] **Step 3: Implement the disposal stack and public session API**

```js
// required exports in race3d/session.js
export function createDisposalStack() {
  const resources = [];
  let disposed = false;
  return {
    use(resource) { if (disposed) throw new Error('session already disposed'); resources.push(resource); return resource; },
    dispose() { if (disposed) return; disposed = true; for (const resource of resources.reverse()) resource.dispose?.(); resources.length = 0; },
  };
}

export async function startRace3D({ mount, config, onFinish, onExit, onError }) {
  // Initialize owned modules, run countdown, start the fixed-step/render loop,
  // emit one result, and return { destroy }.
}
```

The session initialization order is HUD, scene, assets, physics, track, vehicles, input, AI, camera, effects, and audio. Register each resource immediately after creation. During each frame: read controls, locate both cars on the track, update player and AI before the Rapier step, sync visuals, update progress, camera, effects, audio, and HUD, then render. Guard `onFinish` with a boolean so rewards cannot settle twice.

In development builds, expose the exact E2E hooks below and remove them during disposal:

```js
if (import.meta.env.DEV) {
  window.__race3dDebug = {
    finishPlayer: () => finishRacer(playerState, elapsedSeconds),
    stats: () => ({
      frames,
      objectCount: scene.children.length,
      physicsBodies: physics.world.bodies.len(),
      particleActive: effects.activeCount(),
      disposed,
    }),
  };
}
// disposal path
if (window.__race3dDebug) delete window.__race3dDebug;
```

- [ ] **Step 4: Implement HUD states**

`createRaceHud(mount)` renders exactly one `.race3d-hud` containing loading progress, countdown, speed, `1/2` position, percentage progress, nitro meter, and a recoverable error panel. Expose `loading(value, label)`, `countdown(text)`, `update(telemetry)`, `error(message)`, and `dispose()`.

- [ ] **Step 5: Add stable desktop race styles**

In `race3d/race3d.css`, make `.race3d-stage` full-width with height `min(78vh, 820px)` and minimum height `520px`; canvas fills the stage without changing layout. Position HUD values at fixed edge insets, use compact typography, and add a non-interactive screen-edge speed overlay. At widths below `900px`, reduce HUD size and stage minimum height without adding touch controls.

- [ ] **Step 6: Run lifecycle tests and all unit tests**

Run: `npm test -- tests/unit/session-lifecycle.test.js`

Then run: `npm test`

Expected: lifecycle test and the complete unit suite pass.

- [ ] **Step 7: Commit the session checkpoint when Git is available**

```bash
git add race3d/session.js race3d/hud race3d/race3d.css tests/unit/session-lifecycle.test.js
git commit -m "feat: orchestrate 3d race session"
```

### Task 9: Integrate the 3D route with the existing game

**Files:**
- Create: `race3d/bridge.js`
- Modify: `index.html:35-67,90-93`
- Modify: `game.js:450-464,1083-1150,1383-1404,1549-1577`
- Modify: `style.css:250-810`
- Create: `tests/e2e/race3d.spec.js`

- [ ] **Step 1: Write a failing Playwright route test**

```js
// tests/e2e/race3d.spec.js
import { expect, test } from '@playwright/test';

test('approved matchup launches the 3d race', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('engine-battle-save-v1', JSON.stringify({ trophies: 10, ownedCars: ['porsche', 'gtr'], myCar: 'porsche', oppCar: 'gtr', trackMap: 'race', carWear: {}, carDamage: {} })));
  await page.reload();
  await page.getByRole('button', { name: /开始比赛/ }).click();
  await expect(page.locator('canvas[data-race3d]')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.race3d-hud')).toBeVisible();
});
```

- [ ] **Step 2: Install the Playwright browser and verify the route test fails**

Run: `npx playwright install chromium`

Then run: `npm run test:e2e -- tests/e2e/race3d.spec.js`

Expected: FAIL because the 3D bridge and canvas are not connected to the page.

- [ ] **Step 3: Add the bridge and race mount**

```js
// race3d/bridge.js
window.race3dReady = import('./session.js');
```

In `index.html`, link `/race3d/race3d.css`, add `<div id="race3d-stage" class="race3d-stage" hidden></div>` inside `#screen-race`, wrap the existing race markup and controls in `<div id="legacy-race">`, and load `<script src="race3d/bridge.js"></script>` immediately before `game.js`.

- [ ] **Step 4: Add the 3D route adapter in `game.js`**

```js
let activeRace3D = null;
function isRace3DConfig(r) { return r.myCar === 'porsche' && r.oppCar === 'gtr' && r.mapId === 'race'; }

async function gotoRace3D() {
  showScreen('#screen-race');
  const stage = $('#race3d-stage');
  stage.hidden = false;
  $('#legacy-race').hidden = true;
  try {
    const { startRace3D } = await window.race3dReady;
    activeRace3D = await startRace3D({
      mount: stage,
      config: { playerId: race.myCar, opponentId: race.oppCar, playerLevel: race.myV, opponentLevel: race.oppV },
      onFinish: settleRace3D,
      onExit: returnFromRace3D,
      onError: (error) => console.error('3D race failed', error),
    });
  } catch (error) {
    stage.hidden = true;
    $('#legacy-race').hidden = false;
    gotoRace();
  }
}
```

Change `startSelectedRace()` to call `gotoRace3D()` for the approved route and `gotoRace()` otherwise. Add a `race3dInputActive` guard to the legacy key handlers.

- [ ] **Step 5: Share result settlement without double rewards**

Extract the body of `endRace()` after loop cleanup into `settleRaceResult({ youWin })`. Legacy `endRace()` computes `youWin` and calls it. `settleRace3D(result)` destroys the session, clears `activeRace3D`, and calls `settleRaceResult(result)`. The result modal's Again and Garage handlers must destroy any active 3D session before navigation.

- [ ] **Step 6: Scope legacy styles and verify the focused E2E test**

Prefix legacy-only race selectors with `#legacy-race` or `.legacy-race-active`; do not alter garage, modal, or showroom selectors.

Run: `npm run test:e2e -- tests/e2e/race3d.spec.js`

Expected: the 3D canvas and HUD become visible for Porsche versus GT-R on the race map.

- [ ] **Step 7: Commit the integration checkpoint when Git is available**

```bash
git add index.html game.js style.css race3d/bridge.js tests/e2e/race3d.spec.js
git commit -m "feat: integrate 3d race with game flow"
```

### Task 10: Complete visual, performance, failure, and reward verification

**Files:**
- Modify: `tests/e2e/race3d.spec.js`
- Modify: `README.md:5-17`

- [ ] **Step 1: Add complete E2E checks**

Extend the Playwright file with tests that:

- Fail on any unexpected response with status `>= 400` under `/assets/race3d/`.
- Sample the WebGL canvas with `page.screenshot()` plus a canvas pixel readback hook and assert more than 10% of sampled pixels differ from the clear color.
- Hold `W`, then `A`, then `S`, and assert speed rises, steering telemetry changes, and speed falls.
- Hold `Space` while above activation speed and assert the nitro meter decreases.
- Drive off-road through a test-only deterministic input sequence and assert `.race3d-stage[data-surface="offroad"]` appears.
- Force a finish through `window.__race3dDebug.finishPlayer()` enabled only when `import.meta.env.DEV`, then assert the modal appears and trophies increase exactly once.
- Click Again, then Garage, and assert only one canvas and one `.race3d-hud` exist after each transition.
- Run at `1440x900` and `960x720`; assert HUD boxes do not intersect each other or the player-car screen-space bounding box.
- Record frame timing at `1920x1080`; require a median rate of at least 55 FPS and a 95th-percentile frame time below 28 ms on the agreed desktop test machine.

- [ ] **Step 2: Add context-loss and required-asset failure tests**

Intercept `player-car.glb` with HTTP 404 and assert the error panel names the failed asset and offers Return to Garage. Dispatch `WEBGL_lose_context` when supported and assert the race pauses, attempts one recovery, and returns to a recoverable state without creating a second animation loop.

- [ ] **Step 3: Add a two-minute resource stability test**

Expose `window.__race3dDebug.stats()` in development with `{ frames, objectCount, physicsBodies, particleActive, disposed }`. Run accelerated deterministic simulation for the equivalent of 120 seconds, then assert object count, physics body count, and particle pool size remain bounded and no page errors occur.

- [ ] **Step 4: Update player documentation**

Replace direct-file startup with:

```bash
npm install
npm run dev
```

Document `W/Up` throttle, `S/Down` brake, `A/D` continuous steering, and `Space` nitro. State that the 3D vertical slice currently runs only for Porsche 911 versus Nissan GT-R on the race map; other combinations use the legacy race.

- [ ] **Step 5: Run fresh full verification**

Run: `npm run verify`

Expected: all unit tests pass, Vite production build succeeds, all Playwright tests pass, no required race asset returns 404, and the two-minute resource test stays within fixed pool/body bounds.

- [ ] **Step 6: Inspect screenshots and canvas pixels at both viewports**

Open the Playwright screenshots for start, normal driving, drift, nitro, off-road, impact, and finish. Confirm the canvas is nonblank, the player car occupies the lower quarter without clipping, road framing remains readable, and HUD elements do not overlap.

- [ ] **Step 7: Commit the verified vertical slice when Git is available**

```bash
git add tests/e2e/race3d.spec.js README.md
git commit -m "test: verify 3d race vertical slice"
```
