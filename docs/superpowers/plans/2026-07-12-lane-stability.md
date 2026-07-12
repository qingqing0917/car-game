# Legacy Race Lane Stability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep the player's car in its selected lane unless the player supplies left or right steering input.

**Architecture:** Preserve the existing continuous `r.lane` model and browser input loop. Remove curvature as a source of player lane mutation, then use the existing handling rate to settle a released steering position toward the nearest integer lane.

**Tech Stack:** Vanilla JavaScript, Playwright, Vitest, Vite

---

### Task 1: Add player lane stability regressions

**Files:**
- Modify: `tests/e2e/legacy-collision.spec.js`

- [ ] **Step 1: Add a deterministic curved-track throttle test**

Start a legacy race with `Math.random = () => 0.4`, record the player's initial car center, hold `ArrowUp` until progress exceeds 700, and assert the final center differs by less than 5 pixels.

- [ ] **Step 2: Add a steering-release centering test**

Record the initial centers for lane 2 and lane 1, steer right briefly, release, wait for settling, and assert the player center reaches the inferred lane 3 center within 5 pixels.

- [ ] **Step 3: Verify both tests fail for the intended reasons**

Run:

```bash
npx playwright test tests/e2e/legacy-collision.spec.js --grep "throttle stays|steering release"
```

Expected: the throttle test reports lateral displacement from curvature, and the release test reports that the player remains between lane centers.

### Task 2: Stabilize player lane control

**Files:**
- Modify: `game.js:1258-1303`
- Test: `tests/e2e/legacy-collision.spec.js`

- [ ] **Step 1: Remove curvature-driven lane mutation for the player**

Delete the player-only update below while retaining `curve` for visual drift and edge feedback:

```js
const push = curve * DRIVE_CENTRIFUGAL * (r.speed / 260) * dt;
r.lane = Math.max(0, Math.min(race.drive.laneCount - 1, r.lane + push));
```

- [ ] **Step 2: Settle released steering to the nearest lane**

After left/right input handling, add:

```js
if (!driveKeys.left && !driveKeys.right) {
  const targetLane = Math.round(r.lane);
  r.lane += Math.sign(targetLane - r.lane)
    * Math.min(Math.abs(targetLane - r.lane), r.handling * dt);
}
```

Keep the existing clamp and exact-center snap.

- [ ] **Step 3: Verify the focused behavior**

Run:

```bash
npx playwright test tests/e2e/legacy-collision.spec.js
```

Expected: all legacy launch, lane stability, and collision tests pass.

- [ ] **Step 4: Verify the repository**

Run:

```bash
npm run verify
```

Expected: unit tests and build pass; all software-rendered end-to-end tests pass, while the hardware frame pacing test may be skipped under SwiftShader.
