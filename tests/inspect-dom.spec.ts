import { test } from '@playwright/test';

test('inspect DOM and styles', async ({ page, context }) => {
  await context.clearCookies();
  
  await page.goto('http://localhost:4200/ocio', { 
    waitUntil: 'domcontentloaded',
    timeout: 15000 
  });
  
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  
  // Get the HTML of the tabs section
  const tabsHTML = await page.locator('button:has-text("Planes")').evaluate((el) => {
    return {
      outerHTML: el.outerHTML,
      classes: el.className,
      computedStyles: {
        padding: window.getComputedStyle(el).padding,
        backgroundColor: window.getComputedStyle(el).backgroundColor,
        borderRadius: window.getComputedStyle(el).borderRadius,
        boxShadow: window.getComputedStyle(el).boxShadow
      }
    };
  });
  
  console.log('=== TABS BUTTON ===');
  console.log(JSON.stringify(tabsHTML, null, 2));
  
  // Get parent container classes
  const containerHTML = await page.locator('button:has-text("Planes")').evaluate((el) => {
    return {
      parentHTML: el.parentElement?.outerHTML.substring(0, 200),
      parentClasses: el.parentElement?.className
    };
  });
  
  console.log('\n=== TABS CONTAINER ===');
  console.log(JSON.stringify(containerHTML, null, 2));
  
  // Get filter button info
  const filterHTML = await page.locator('button:has-text("En casa")').evaluate((el) => {
    return {
      outerHTML: el.outerHTML,
      classes: el.className,
      computedStyles: {
        padding: window.getComputedStyle(el).padding,
        paddingLeft: window.getComputedStyle(el).paddingLeft,
        paddingRight: window.getComputedStyle(el).paddingRight,
        borderRadius: window.getComputedStyle(el).borderRadius,
        boxShadow: window.getComputedStyle(el).boxShadow
      }
    };
  });
  
  console.log('\n=== FILTER BUTTON ===');
  console.log(JSON.stringify(filterHTML, null, 2));
});
