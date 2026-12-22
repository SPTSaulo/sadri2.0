import { test, expect } from '@playwright/test';

test.describe('Verificación de estilos en página Ocio', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.clearCookies();
    await page.goto('http://localhost:4200/ocio', { 
      waitUntil: 'domcontentloaded',
      timeout: 15000 
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
  });

  test('Los tabs deben tener padding correcto (py-3 px-4 = 12px 16px)', async ({ page }) => {
    const planesTab = page.locator('button:has-text("Planes")');
    await expect(planesTab).toBeVisible();
    
    const styles = await planesTab.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        paddingTop: computed.paddingTop,
        paddingRight: computed.paddingRight,
        paddingBottom: computed.paddingBottom,
        paddingLeft: computed.paddingLeft
      };
    });
    
    console.log('📊 Tabs - Padding:', styles);
    
    // py-3 = 0.75rem = 12px, px-4 = 1rem = 16px
    expect(styles.paddingTop).toBe('12px');
    expect(styles.paddingBottom).toBe('12px');
    expect(styles.paddingLeft).toBe('16px');
    expect(styles.paddingRight).toBe('16px');
  });

  test('Los tabs activos deben tener border-radius completo (rounded-full)', async ({ page }) => {
    const planesTab = page.locator('button:has-text("Planes")');
    
    const borderRadius = await planesTab.evaluate((el) => {
      return window.getComputedStyle(el).borderRadius;
    });
    
    console.log('📊 Tabs - Border radius:', borderRadius);
    
    // rounded-full = 9999px
    expect(borderRadius).toBe('9999px');
  });

  test('Los tabs activos deben tener box-shadow (shadow-md)', async ({ page }) => {
    const planesTab = page.locator('button:has-text("Planes")');
    
    const boxShadow = await planesTab.evaluate((el) => {
      return window.getComputedStyle(el).boxShadow;
    });
    
    console.log('📊 Tabs - Box shadow:', boxShadow);
    
    // shadow-md debe tener rgba(0, 0, 0, 0.1)
    expect(boxShadow).toContain('rgba(0, 0, 0, 0.1)');
    expect(boxShadow).not.toBe('none');
  });

  test('Los filtros deben tener padding correcto (py-2.5 px-6 = 10px 24px)', async ({ page }) => {
    const enCasaFilter = page.locator('button:has-text("En casa")');
    await expect(enCasaFilter).toBeVisible();
    
    const styles = await enCasaFilter.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        paddingTop: computed.paddingTop,
        paddingRight: computed.paddingRight,
        paddingBottom: computed.paddingBottom,
        paddingLeft: computed.paddingLeft
      };
    });
    
    console.log('📊 Filtros - Padding:', styles);
    
    // py-2.5 = 0.625rem = 10px, px-6 = 1.5rem = 24px
    expect(styles.paddingTop).toBe('10px');
    expect(styles.paddingBottom).toBe('10px');
    expect(styles.paddingLeft).toBe('24px');
    expect(styles.paddingRight).toBe('24px');
  });

  test('Los filtros deben tener border-radius completo', async ({ page }) => {
    const enCasaFilter = page.locator('button:has-text("En casa")');
    
    const borderRadius = await enCasaFilter.evaluate((el) => {
      return window.getComputedStyle(el).borderRadius;
    });
    
    console.log('📊 Filtros - Border radius:', borderRadius);
    
    expect(borderRadius).toBe('9999px');
  });

  test('Los filtros deben tener box-shadow', async ({ page }) => {
    const enCasaFilter = page.locator('button:has-text("En casa")');
    
    const boxShadow = await enCasaFilter.evaluate((el) => {
      return window.getComputedStyle(el).boxShadow;
    });
    
    console.log('📊 Filtros - Box shadow:', boxShadow);
    
    expect(boxShadow).toContain('rgba(0, 0, 0, 0.1)');
    expect(boxShadow).not.toBe('none');
  });

  test('Al hacer click en un filtro, debe aplicarse scale(1.05)', async ({ page }) => {
    const enCasaFilter = page.locator('button:has-text("En casa")');
    
    // Click en el filtro
    await enCasaFilter.click();
    await page.waitForTimeout(300);
    
    const transform = await enCasaFilter.evaluate((el) => {
      return window.getComputedStyle(el).transform;
    });
    
    console.log('📊 Filtro activo - Transform:', transform);
    
    // scale(1.05) se representa como matrix(1.05, 0, 0, 1.05, 0, 0)
    expect(transform).toContain('1.05');
  });

  test('El contenedor de tabs debe tener padding y fondo blanco', async ({ page }) => {
    const tabsContainer = page.locator('div.flex.gap-2.mb-6.bg-white').first();
    
    const styles = await tabsContainer.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        backgroundColor: computed.backgroundColor,
        borderRadius: computed.borderRadius,
        padding: computed.padding
      };
    });
    
    console.log('📊 Contenedor tabs:', styles);
    
    expect(styles.backgroundColor).toBe('rgb(255, 255, 255)'); // white
    expect(styles.borderRadius).toBe('9999px'); // rounded-full
    expect(styles.padding).toBe('4px'); // p-1 = 0.25rem = 4px
  });

  test('Screenshot final para inspección visual', async ({ page }) => {
    await page.screenshot({ 
      path: 'tests/screenshots/ocio-verified.png', 
      fullPage: true 
    });
    
    console.log('✅ Screenshot guardado en tests/screenshots/ocio-verified.png');
  });
});
