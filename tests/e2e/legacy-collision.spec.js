import { expect, test } from '@playwright/test';

function rectanglesIntersect(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

async function startLegacyRace(page, {
  deterministicRandom = false,
  randomValue = null,
  myCar = 'porsche',
  opponentCar = 'benzsedan',
} = {}) {
  const fixedRandom = randomValue ?? (deterministicRandom ? 0 : null);
  if (fixedRandom != null) {
    await page.addInitScript((value) => {
      Math.random = () => value;
    }, fixedRandom);
  }
  await page.goto('/');
  await page.evaluate(({ player, opponent }) => localStorage.setItem('engine-battle-save-v1', JSON.stringify({
    trophies: 10,
    ownedCars: [player, opponent],
    myCar: player,
    oppCar: opponent,
    trackMap: 'race',
    carWear: {},
    carDamage: {},
  })), { player: myCar, opponent: opponentCar });
  await page.reload();
  await page.getByRole('button', { name: /开始比赛/ }).click();
  await expect(page.locator('#legacy-race')).toBeVisible();
  await page.waitForFunction(() => Boolean(window.__legacyRaceDebug));
}

test('little jaguar uses its top-view fallback race image', async ({ page }, testInfo) => {
  await startLegacyRace(page, { myCar: 'jaguarcx75' });

  await expect(page.locator('#racer-you')).toHaveClass(/rear-view/);
  await expect(page.locator('#racer-you .car-rear-photo image'))
    .toHaveAttribute('href', /jaguarcx75-race-top\.png$/);
  await expect(page.locator('#race-scene')).toHaveClass(/racing/, { timeout: 5000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: testInfo.outputPath('jaguarcx75-top-fallback-race.png'), fullPage: true });
});

test('hellcat uses the GTR fallback rear race image', async ({ page }, testInfo) => {
  await startLegacyRace(page, { myCar: 'hellcat' });

  await expect(page.locator('#racer-you')).toHaveClass(/rear-view/);
  await expect(page.locator('#racer-you .car-rear-photo image'))
    .toHaveAttribute('href', /gtr-rear\.png$/);
  await expect(page.locator('#race-scene')).toHaveClass(/racing/, { timeout: 5000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: testInfo.outputPath('hellcat-gtr-fallback-race.png'), fullPage: true });
});

function snapshotAfterLaunch(page, delay) {
  return page.evaluate((wait) => new Promise((resolve) => {
    const scene = document.querySelector('#race-scene');
    const capture = () => setTimeout(() => resolve(window.__legacyRaceDebug.snapshot()), wait);
    if (scene.classList.contains('racing')) {
      capture();
      return;
    }
    const observer = new MutationObserver(() => {
      if (!scene.classList.contains('racing')) return;
      observer.disconnect();
      capture();
    });
    observer.observe(scene, { attributes: true, attributeFilter: ['class'] });
  }), delay);
}

test('legacy player holding throttle stays in its lane through curves', async ({ page }) => {
  await startLegacyRace(page, { randomValue: 0.4 });
  const start = await page.evaluate(() => window.__legacyRaceDebug.snapshot());
  await expect(page.locator('#race-scene')).toHaveClass(/racing/, { timeout: 5000 });

  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(
    () => window.__legacyRaceDebug.snapshot().you.progress > 700,
    null,
    { timeout: 15000 },
  );
  await page.keyboard.up('ArrowUp');
  const after = await page.evaluate(() => window.__legacyRaceDebug.snapshot());
  const startCenter = (start.you.rect.left + start.you.rect.right) / 2;
  const afterCenter = (after.you.rect.left + after.you.rect.right) / 2;

  expect(Math.abs(afterCenter - startCenter)).toBeLessThan(5);
});

test('legacy player steering release settles at the nearest lane center', async ({ page }) => {
  await startLegacyRace(page, { deterministicRandom: true });
  await expect(page.locator('#race-scene')).toHaveClass(/racing/, { timeout: 5000 });

  const released = await page.evaluate(() => window.__legacyRaceDebug.setPlayerLane(2.3));
  await page.waitForTimeout(500);
  const after = await page.evaluate(() => window.__legacyRaceDebug.snapshot());
  const expectedLane = Math.round(released.you.lane);

  expect(Math.abs(released.you.lane - expectedLane)).toBeGreaterThan(0.08);
  expect(Math.abs(after.you.lane - expectedLane)).toBeLessThan(0.02);
});

test('legacy opponent does not jump the start', async ({ page }) => {
  await startLegacyRace(page, { deterministicRandom: true });

  const snapshot = await snapshotAfterLaunch(page, 250);

  expect(snapshot.opponent.progress).toBeLessThan(0.5);
});

test('legacy opponent holds its starting lane during launch', async ({ page }) => {
  await startLegacyRace(page, { deterministicRandom: true });
  const start = await page.evaluate(() => window.__legacyRaceDebug.snapshot());

  const after = await snapshotAfterLaunch(page, 700);
  const startCenter = (start.opponent.rect.left + start.opponent.rect.right) / 2;
  const afterCenter = (after.opponent.rect.left + after.opponent.rect.right) / 2;

  expect(Math.abs(afterCenter - startCenter)).toBeLessThan(5);
});

test('legacy racers in adjacent starting lanes do not collide', async ({ page }) => {
  await startLegacyRace(page);

  const result = await page.evaluate(() => window.__legacyRaceDebug.resolveCollision());

  expect(result).toBe(false);
  await expect(page.locator('#racer-you')).not.toHaveClass(/crashed/);
  await expect(page.locator('#racer-opp')).not.toHaveClass(/crashed/);
});

test('legacy racers cannot occupy the same road space', async ({ page }, testInfo) => {
  await startLegacyRace(page);

  const before = await page.evaluate(() => window.__legacyRaceDebug.forceOverlap());
  expect(rectanglesIntersect(before.you.rect, before.opponent.rect)).toBe(true);

  const after = await page.evaluate(() => {
    window.__legacyRaceDebug.resolveCollision();
    return window.__legacyRaceDebug.snapshot();
  });
  expect(rectanglesIntersect(after.you.rect, after.opponent.rect)).toBe(false);
  expect(after.you.speed).toBeLessThan(before.you.speed);
  await page.screenshot({ path: testInfo.outputPath('legacy-collision-separated.png'), fullPage: true });
});
