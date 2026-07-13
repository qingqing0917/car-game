import { expect, test } from '@playwright/test';

test('affordable locked car highlights its purchase action', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('engine-battle-save-v1', JSON.stringify({
    trophies: 10,
    ownedCars: ['porsche'],
    myCar: 'porsche',
    oppCar: 'random',
    trackMap: 'race',
    carWear: {},
    carDamage: {},
  })));
  await page.reload();

  const affordable = page.locator('.car-card.locked').filter({
    has: page.locator('.buy-btn:not(:disabled)'),
  }).first();
  const expensive = page.locator('.car-card.locked').filter({
    has: page.locator('.buy-btn:disabled'),
  }).first();
  await expect(affordable).toBeVisible();
  await expect(expensive).toBeVisible();

  const appearance = await affordable.evaluate((card) => {
    const vehicle = card.querySelector('.car-svg');
    const button = card.querySelector('.buy-btn');
    return {
      cardFilter: getComputedStyle(card).filter,
      vehicleFilter: getComputedStyle(vehicle).filter,
      buttonBackground: getComputedStyle(button).backgroundImage,
    };
  });

  expect(appearance.cardFilter).toBe('none');
  expect(appearance.vehicleFilter).not.toBe('none');
  expect(appearance.buttonBackground).toContain('linear-gradient');
  await expect(expensive.locator('.buy-btn')).toBeDisabled();
  await page.screenshot({ path: testInfo.outputPath('garage-purchase-state.png'), fullPage: true });
});
