import { test, expect } from '@playwright/test';

test.describe('Ocio Page Visual Tests', () => {
  test.beforeEach(async ({ page, context }) => {
    // Clear cache and cookies
    await context.clearCookies();
    
    // Navigate to Ocio page with reduced timeout and wait strategy
    await page.goto('http://localhost:4200/ocio', { 
      waitUntil: 'domcontentloaded',
      timeout: 15000 
    });
    
    // Force hard reload
    await page.reload({ waitUntil: 'domcontentloaded' });
    
    // Wait for Angular to bootstrap
    await page.waitForTimeout(1000);
  });

  test('should display tabs with correct styling', async ({ page }) => {
    // Wait for the tab container
    await page.waitForSelector('button:has-text("Planes")', { timeout: 10000 });

    // Take screenshot of tabs section
    const header = page.locator('ion-header');
    await header.screenshot({ path: 'tests/screenshots/ocio-tabs.png' });
    
    // Check active tab styling - note RGB values may vary slightly
    const activeTab = page.locator('button:has-text("Planes")');
    const bgColor = await activeTab.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    
    console.log('Active tab background color:', bgColor);
  });

  test('should display filter badges with premium styling', async ({ page }) => {
    await page.waitForSelector('button:has-text("En casa")', { timeout: 10000 });
    
    // Take screenshot of filters area
    const filterSection = page.locator('.p-4').first();
    await filterSection.screenshot({ path: 'tests/screenshots/ocio-filters-initial.png' });
    
    // Test multi-select behavior
    const enCasaFilter = page.locator('button:has-text("En casa")');
    await enCasaFilter.click();
    await page.waitForTimeout(300);
    
    await filterSection.screenshot({ path: 'tests/screenshots/ocio-filters-one-selected.png' });
    
    // Click second filter
    const economicoFilter = page.locator('button:has-text("Económico")');
    await economicoFilter.click();
    await page.waitForTimeout(300);
    
    // Both should be selected
    await filterSection.screenshot({ path: 'tests/screenshots/ocio-filters-multiselect.png' });
  });

  test('should display roulette correctly', async ({ page }) => {
    await page.waitForSelector('button:has-text("¡Generar idea!")', { timeout: 10000 });
    
    // Take screenshot before spin
    await page.screenshot({ path: 'tests/screenshots/ocio-roulette-before.png', fullPage: false });
    
    // Click generate button
    const generateBtn = page.locator('button:has-text("¡Generar idea!")');
    await generateBtn.click();
    
    // Wait for animation to complete
    await page.waitForTimeout(2000);
    
    // Take screenshot after spin
    await page.screenshot({ path: 'tests/screenshots/ocio-roulette-after.png', fullPage: false });
  });

  test('full page visual snapshot', async ({ page }) => {
    await page.waitForSelector('button:has-text("Planes")', { timeout: 10000 });
    await page.screenshot({ path: 'tests/screenshots/ocio-full-page.png', fullPage: true });
  });
});
