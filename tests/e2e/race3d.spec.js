import { expect, test } from '@playwright/test';

async function seedRace(page, trophies = 10) {
  await page.goto('/');
  await page.evaluate(({ trophies }) => localStorage.setItem('engine-battle-save-v1', JSON.stringify({
    trophies,
    ownedCars: ['porsche', 'gtr'],
    myCar: 'porsche',
    oppCar: 'gtr',
    trackMap: 'race',
    carWear: {},
    carDamage: {},
  })), { trophies });
  await page.reload();
}

async function launchRace(page) {
  await page.getByRole('button', { name: /开始比赛/ }).click();
  await expect(page.locator('canvas[data-race3d]')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.race3d-hud')).toBeVisible();
  await page.waitForFunction(() => Boolean(window.__race3dDebug));
}

function rectanglesIntersect(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

test('approved matchup renders a nonblank 3d race', async ({ page }, testInfo) => {
  const failedAssets = [];
  page.on('response', (response) => {
    if (response.url().includes('/assets/race3d/') && response.status() >= 400) {
      failedAssets.push(`${response.status()} ${response.url()}`);
    }
  });
  await seedRace(page);
  await launchRace(page);
  await page.waitForTimeout(3600);
  await page.keyboard.down('w');
  await page.waitForTimeout(1400);
  const pixels = await page.locator('canvas[data-race3d]').evaluate((canvas) => {
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const pixel = new Uint8Array(4);
    const reference = new Uint8Array(4);
    gl.readPixels(1, canvas.height - 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, reference);
    let sampled = 0;
    let different = 0;
    for (let y = 1; y < 12; y += 1) {
      for (let x = 1; x < 20; x += 1) {
        gl.readPixels(
          Math.floor(canvas.width * x / 20),
          Math.floor(canvas.height * y / 12),
          1,
          1,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          pixel,
        );
        sampled += 1;
        const distance = Math.abs(pixel[0] - reference[0])
          + Math.abs(pixel[1] - reference[1])
          + Math.abs(pixel[2] - reference[2]);
        if (distance > 15) different += 1;
      }
    }
    return { sampled, different };
  });
  expect(pixels.different / pixels.sampled).toBeGreaterThan(0.1);
  expect(failedAssets).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('race3d-start.png'), fullPage: true });
  await page.keyboard.up('w');
});

test('keyboard controls acceleration steering nitro and braking', async ({ page }, testInfo) => {
  await seedRace(page);
  await launchRace(page);
  await page.waitForTimeout(3600);
  const before = await page.evaluate(() => window.__race3dDebug.telemetry());
  await page.keyboard.down('w');
  await page.evaluate(() => window.__race3dDebug.driveCurrent(1));
  const accelerated = await page.evaluate(() => window.__race3dDebug.telemetry());
  expect(accelerated.player.speed).toBeGreaterThan(before.player.speed + 5);
  await page.screenshot({ path: testInfo.outputPath('race3d-driving.png'), fullPage: true });

  const nitroBefore = accelerated.player.nitro;
  await page.keyboard.down('Space');
  await page.evaluate(() => window.__race3dDebug.driveCurrent(0.7));
  await page.keyboard.up('Space');
  const boosted = await page.evaluate(() => window.__race3dDebug.telemetry());
  expect(boosted.player.nitro).toBeLessThan(nitroBefore);
  await page.screenshot({ path: testInfo.outputPath('race3d-nitro.png'), fullPage: true });

  await page.keyboard.down('a');
  await page.evaluate(() => window.__race3dDebug.driveCurrent(0.4));
  const steering = await page.evaluate(() => window.__race3dDebug.telemetry());
  expect(steering.input.steer).toBe(1);
  await page.keyboard.up('a');
  const steered = await page.evaluate(() => window.__race3dDebug.telemetry());
  expect(Math.abs(steered.player.yaw - boosted.player.yaw)).toBeGreaterThan(0.04);
  expect(Math.abs(steered.player.position[0] - boosted.player.position[0])).toBeGreaterThan(0.15);

  await page.keyboard.up('w');
  await page.keyboard.down('s');
  await page.evaluate(() => window.__race3dDebug.driveCurrent(1));
  await page.keyboard.up('s');
  const braked = await page.evaluate(() => window.__race3dDebug.telemetry());
  expect(braked.player.speed).toBeLessThan(steered.player.speed);
});

test('finish settles rewards once and restart owns one canvas', async ({ page }, testInfo) => {
  await seedRace(page, 10);
  await launchRace(page);
  await page.evaluate(() => window.__race3dDebug.finishPlayer());
  await expect(page.locator('#modal')).not.toHaveClass(/hidden/, { timeout: 3000 });
  await page.screenshot({ path: testInfo.outputPath('race3d-finish.png'), fullPage: true });
  const firstTrophies = await page.evaluate(() => JSON.parse(localStorage.getItem('engine-battle-save-v1')).trophies);
  expect(firstTrophies).toBeGreaterThan(10);
  await page.waitForTimeout(800);
  const secondTrophies = await page.evaluate(() => JSON.parse(localStorage.getItem('engine-battle-save-v1')).trophies);
  expect(secondTrophies).toBe(firstTrophies);
  expect(await page.locator('canvas[data-race3d]').count()).toBe(0);

  await page.locator('#modal-again').click();
  await expect(page.locator('canvas[data-race3d]')).toHaveCount(1, { timeout: 20000 });
  await page.waitForFunction(() => Boolean(window.__race3dDebug));
  await page.evaluate(() => window.__race3dDebug.finishPlayer());
  await expect(page.locator('#modal')).not.toHaveClass(/hidden/, { timeout: 3000 });
  await page.locator('#modal-garage').click();
  await expect(page.locator('#screen-garage')).toHaveClass(/active/);
  expect(await page.locator('canvas[data-race3d]').count()).toBe(0);
});

test('missing required car asset shows a recoverable error', async ({ page }) => {
  await page.route('**/assets/race3d/vehicles/player-car.glb', (route) => route.fulfill({ status: 404, body: 'missing' }));
  await seedRace(page);
  await page.getByRole('button', { name: /开始比赛/ }).click();
  await expect(page.locator('.race3d-error')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('.race3d-error p')).toContainText('playerCar');
  await page.locator('.race3d-error button').click();
  await expect(page.locator('#screen-garage')).toHaveClass(/active/);
});

test('drift and off-road feedback follow continuous controls', async ({ page }, testInfo) => {
  await seedRace(page);
  await launchRace(page);
  await page.waitForTimeout(3600);
  await page.keyboard.down('w');
  await page.evaluate(() => window.__race3dDebug.drive({ throttle: 1, brake: 0, steer: 0, nitro: false }, 1.5));
  expect((await page.evaluate(() => window.__race3dDebug.telemetry().player.speed))).toBeGreaterThan(20);
  await page.keyboard.down('a');
  await page.keyboard.down('s');
  const drifting = await page.evaluate(() => {
    window.__race3dDebug.drive({ throttle: 1, brake: 0.25, steer: 1, nitro: false }, 0.2);
    return window.__race3dDebug.telemetry().player.drifting;
  });
  expect(drifting).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('race3d-drift.png'), fullPage: true });
  await page.keyboard.up('s');
  await page.evaluate(() => window.__race3dDebug.drive({ throttle: 1, brake: 0, steer: 1, nitro: false }, 2.5));
  await expect(page.locator('.race3d-stage')).toHaveAttribute('data-surface', 'offroad', { timeout: 7000 });
  const offroad = await page.evaluate(() => window.__race3dDebug.telemetry().player);
  expect(offroad.onRoad).toBe(false);
  expect(offroad.position[1]).toBeGreaterThan(-2);
  await page.screenshot({ path: testInfo.outputPath('race3d-offroad.png'), fullPage: true });
  await page.keyboard.up('a');
  await page.keyboard.up('w');
});

test('one WebGL context loss pauses and recovers without a second loop', async ({ page }) => {
  await seedRace(page);
  await launchRace(page);
  await page.waitForTimeout(3600);
  const supported = await page.locator('canvas[data-race3d]').evaluate((canvas) => {
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const extension = gl.getExtension('WEBGL_lose_context');
    if (!extension) return false;
    window.__race3dLoseContext = extension;
    extension.loseContext();
    return true;
  });
  test.skip(!supported, 'WEBGL_lose_context is unavailable');
  await page.waitForFunction(() => window.__race3dDebug.stats().contextLosses === 1);
  expect((await page.evaluate(() => window.__race3dDebug.stats())).paused).toBe(true);
  await page.evaluate(() => window.__race3dLoseContext.restoreContext());
  await page.waitForFunction(() => window.__race3dDebug.stats().paused === false);
  const before = await page.evaluate(() => window.__race3dDebug.stats().frames);
  await page.waitForTimeout(1000);
  const after = await page.evaluate(() => window.__race3dDebug.stats().frames);
  expect(after - before).toBeGreaterThan(0);
  expect(after - before).toBeLessThan(100);
});

test('compact desktop HUD stays clear of itself and the player car', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 960, height: 720 });
  await seedRace(page);
  await launchRace(page);
  await page.waitForTimeout(3600);
  await page.keyboard.down('w');
  await page.waitForTimeout(1200);
  await page.keyboard.up('w');
  const layout = await page.evaluate(() => {
    const selectors = ['.race3d-position', '.race3d-progress', '.race3d-speed', '.race3d-nitro'];
    const hud = selectors.map((selector) => {
      const rect = document.querySelector(selector).getBoundingClientRect();
      return { selector, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
    });
    return { hud, car: window.__race3dDebug.playerScreenBounds() };
  });
  for (let index = 0; index < layout.hud.length; index += 1) {
    for (let other = index + 1; other < layout.hud.length; other += 1) {
      expect(rectanglesIntersect(layout.hud[index], layout.hud[other])).toBe(false);
    }
    expect(rectanglesIntersect(layout.hud[index], layout.car)).toBe(false);
  }
  await page.screenshot({ path: testInfo.outputPath('race3d-compact.png'), fullPage: true });
});

test('pooled resources stay bounded for 120 simulated seconds', async ({ page }) => {
  test.setTimeout(60000);
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await seedRace(page);
  await launchRace(page);
  await page.waitForTimeout(3600);
  const before = await page.evaluate(() => window.__race3dDebug.stats());
  await page.evaluate(() => window.__race3dDebug.stress(120));
  const after = await page.evaluate(() => window.__race3dDebug.stats());
  expect(after.objectCount).toBe(before.objectCount);
  expect(after.physicsBodies).toBe(before.physicsBodies);
  expect(after.particleActive).toBeLessThanOrEqual(240);
  expect(pageErrors).toEqual([]);
});

test('hardware frame pacing meets the desktop target', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await seedRace(page);
  await launchRace(page);
  await page.waitForTimeout(3600);
  const renderer = await page.locator('canvas[data-race3d]').evaluate((canvas) => {
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  });
  test.skip(/SwiftShader|Software/i.test(renderer), `hardware FPS unavailable with ${renderer}`);

  const frameTimes = await page.evaluate(() => new Promise((resolve) => {
    const values = [];
    let started;
    let previous;
    const sample = (now) => {
      if (started === undefined) started = now;
      if (previous !== undefined) values.push(now - previous);
      previous = now;
      if (now - started >= 5000) resolve(values);
      else requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }));

  const sorted = [...frameTimes].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const detail = `renderer=${renderer}, median=${median.toFixed(1)}ms, p95=${p95.toFixed(1)}ms`;
  expect(1000 / median, detail).toBeGreaterThanOrEqual(55);
  expect(p95, detail).toBeLessThan(28);
});
