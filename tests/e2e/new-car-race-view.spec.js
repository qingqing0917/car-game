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
  test(`${carId} uses its fallback rear race view`, async ({ page }) => {
    await startLegacyRace(page, carId);

    const playerRacer = page.locator('#racer-you');
    await expect(playerRacer).toHaveClass(/rear-view/);
    await expect(playerRacer.locator('.car-rear-photo image'))
      .toHaveAttribute('href', expectedImage);
    await expect(playerRacer.locator('.car-photo')).toHaveCount(0);
  });
}
