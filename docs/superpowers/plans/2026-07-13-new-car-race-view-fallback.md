# New Car Race View Fallback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make all six newly added cars use upright overhead/rear imagery in legacy races instead of sideways garage artwork.

**Architecture:** Extend the existing `RACE_REAR_IMAGES` lookup in `game.js`; the current `raceCarSVG`, `setupRacer`, and `placeDriveCar` paths then provide the correct race orientation and perspective automatically. Add a separate Playwright regression file so the behavior is tested without mixing this work into the existing uncommitted collision tests.

**Tech Stack:** Vanilla JavaScript, SVG image elements, Vite, Playwright

---

### Task 1: Lock the fallback mappings with failing browser tests

**Files:**
- Create: `tests/e2e/new-car-race-view.spec.js`

- [ ] **Step 1: Write the shared race setup and parameterized tests**

Create `tests/e2e/new-car-race-view.spec.js` with:

```js
import { expect, test } from '@playwright/test';

const FALLBACK_RACE_IMAGES = {
  jaguarcx75: 'assets/cars/jaguarcx75-race-top.png',
  tomahawk: 'assets/cars/porsche-rear.png',
  panther: 'assets/cars/wrangler-rear.png',
  hellcat: 'assets/cars/gtr-rear.png',
  viper: 'assets/cars/ferrari-rear.png',
  silverghost: 'assets/cars/benzsedan-rear.png',
};

async function startLegacyRace(page, myCar) {
  await page.goto('/');
  await page.evaluate((player) => localStorage.setItem('engine-battle-save-v1', JSON.stringify({
    trophies: 60,
    ownedCars: [player, 'porsche'],
    myCar: player,
    oppCar: 'porsche',
    trackMap: 'race',
    carWear: {},
    carDamage: {},
  })), myCar);
  await page.reload();
  await page.getByRole('button', { name: /开始比赛/ }).click();
  await expect(page.locator('#legacy-race')).toBeVisible();
}

for (const [carId, expectedImage] of Object.entries(FALLBACK_RACE_IMAGES)) {
  test(`${carId} uses an upright fallback race image`, async ({ page }) => {
    await startLegacyRace(page, carId);

    const racer = page.locator('#racer-you');
    await expect(racer).toHaveClass(/rear-view/);
    await expect(racer.locator('.car-rear-photo image')).toHaveAttribute('href', expectedImage);
    await expect(racer.locator('.car-photo')).toHaveCount(0);
  });
}
```

- [ ] **Step 2: Run the focused test to verify RED**

Run:

```bash
npx playwright test tests/e2e/new-car-race-view.spec.js --project=chromium
```

Expected: FAIL. Jaguar and Hellcat use different temporary files, while Tomahawk, Panther, Viper, and Silver Ghost do not receive the `rear-view` class.

- [ ] **Step 3: Confirm the failures represent the reported bug**

Check that failures are assertion failures for `rear-view` or `href`, not server startup, missing browser, syntax, or selector errors. Fix only test setup errors and rerun until the expected mapping failures appear.

### Task 2: Switch the six cars to the fallback race views

**Files:**
- Modify: `game.js:201-231`
- Test: `tests/e2e/new-car-race-view.spec.js`

- [ ] **Step 1: Replace the two inconsistent mappings and add the four missing mappings**

In `RACE_REAR_IMAGES`, replace the existing Jaguar and Hellcat entries with the complete fallback block:

```js
  jaguarcx75: { src: 'assets/cars/jaguarcx75-race-top.png', x: 0, y: 0, width: 300, height: 450 },
  tomahawk: { src: 'assets/cars/porsche-rear.png', x: 0, y: 0, width: 300, height: 450 },
  panther: { src: 'assets/cars/wrangler-rear.png', x: 0, y: 0, width: 300, height: 450 },
  hellcat: { src: 'assets/cars/gtr-rear.png', x: 0, y: 0, width: 300, height: 450 },
  viper: { src: 'assets/cars/ferrari-rear.png', x: 0, y: 0, width: 300, height: 450 },
  silverghost: { src: 'assets/cars/benzsedan-rear.png', x: 0, y: 0, width: 300, height: 450 },
```

Do not change `raceCarSVG`, `setupRacer`, `placeDriveCar`, `CAR_IMAGES`, or any vehicle physics.

- [ ] **Step 2: Run the focused test to verify GREEN**

Run:

```bash
npx playwright test tests/e2e/new-car-race-view.spec.js --project=chromium
```

Expected: 6 tests pass.

- [ ] **Step 3: Run the existing legacy race regressions**

Run:

```bash
npx playwright test tests/e2e/legacy-collision.spec.js tests/e2e/new-car-race-view.spec.js --project=chromium
```

Expected: the new six mapping tests and all existing launch, lane, collision, and race-image tests pass. If the two old image-path assertions conflict with the approved fallback design, update only those assertions to the new Jaguar and Hellcat paths, then rerun.

### Task 3: Verify visual layout and the full project

**Files:**
- Modify only if an assertion still references an intentionally replaced image: `tests/e2e/legacy-collision.spec.js:35-54`

- [ ] **Step 1: Inspect all six cars at desktop size**

Start the app:

```bash
npm run dev -- --host 127.0.0.1
```

For each affected car, start a legacy race at `1280 x 800` and capture the active race. Confirm the sprite points toward the top of the road, stays centered in its lane, remains fully visible, and does not overlap the HUD.

- [ ] **Step 2: Inspect all six cars at mobile size**

Repeat the same six races at `390 x 844`. Confirm the sprite remains upright, fits the narrowed lane, and does not overlap race controls or status labels.

- [ ] **Step 3: Run project verification**

Run:

```bash
npm run verify
```

Expected: unit tests, Vite production build, and all Playwright tests pass with no new errors.

- [ ] **Step 4: Review the final diff**

Run:

```bash
git diff --check
git diff -- game.js tests/e2e/new-car-race-view.spec.js tests/e2e/legacy-collision.spec.js
```

Expected: no whitespace errors; only the approved race-image mappings and focused regression coverage are present.

- [ ] **Step 5: Commit only the scoped implementation**

Because `game.js` and `tests/e2e/legacy-collision.spec.js` already contain unrelated user changes, stage only the fallback mapping hunk from those files, plus the complete new test file. Verify the staged diff contains no unrelated work, then commit:

```bash
git diff --cached --check
git diff --cached
git commit -m "fix: restore overhead views for new race cars"
```
