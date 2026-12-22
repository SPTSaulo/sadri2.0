import { test } from '@playwright/test';

test('capture all pages', async ({ page, context }) => {
  await context.clearCookies();
  
  // Home page
  await page.goto('http://localhost:4200/home', { 
    waitUntil: 'domcontentloaded',
    timeout: 15000 
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'tests/screenshots/home-page.png', fullPage: true });
  
  // Ocio page
  await page.goto('http://localhost:4200/ocio', { 
    waitUntil: 'domcontentloaded',
    timeout: 15000 
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'tests/screenshots/ocio-page.png', fullPage: true });
  
  // Recuerdos page
  await page.goto('http://localhost:4200/recuerdos', { 
    waitUntil: 'domcontentloaded',
    timeout: 15000 
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'tests/screenshots/recuerdos-page.png', fullPage: true });
  
  // Gastos page
  await page.goto('http://localhost:4200/gastos', { 
    waitUntil: 'domcontentloaded',
    timeout: 15000 
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'tests/screenshots/gastos-page.png', fullPage: true });
  
  console.log('✅ All pages captured');
});
