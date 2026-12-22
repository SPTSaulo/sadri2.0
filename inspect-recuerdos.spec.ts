import { test, expect } from '@playwright/test';

test('Inspeccionar página de Recuerdos', async ({ page }) => {
  // Navegar a la página de Recuerdos
  await page.goto('http://localhost:8100/recuerdos');
  await page.waitForTimeout(2000);

  // Tomar screenshot completo
  await page.screenshot({ 
    path: 'screenshots/recuerdos-full.png',
    fullPage: true 
  });

  console.log('✓ Screenshot de página completa guardado');

  // Inspeccionar el modal de crear viaje si existe algún viaje
  const fabButton = page.locator('ion-fab-button');
  if (await fabButton.isVisible()) {
    await fabButton.click();
    await page.waitForTimeout(500);
    
    await page.screenshot({ 
      path: 'screenshots/recuerdos-modal-crear.png',
      fullPage: false 
    });
    
    console.log('✓ Screenshot del modal de crear viaje guardado');
    
    // Cerrar modal
    await page.locator('button:has-text("Cancelar")').click();
    await page.waitForTimeout(500);
  }

  // Inspeccionar una tarjeta de viaje si existe
  const tripCards = page.locator('ion-card');
  const cardCount = await tripCards.count();
  
  if (cardCount > 0) {
    console.log(`✓ Encontradas ${cardCount} tarjetas de viaje`);
    
    // Screenshot de la primera tarjeta
    await tripCards.first().screenshot({ 
      path: 'screenshots/recuerdos-tarjeta.png' 
    });
    
    console.log('✓ Screenshot de tarjeta de viaje guardado');
    
    // Intentar abrir el menú de la primera tarjeta
    const menuButton = tripCards.first().locator('button:has(ion-icon[name="ellipsis-vertical"])');
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await page.waitForTimeout(500);
      
      await page.screenshot({ 
        path: 'screenshots/recuerdos-menu-viaje.png',
        fullPage: false 
      });
      
      console.log('✓ Screenshot del menú de viaje guardado');
      
      // Cerrar action sheet
      await page.locator('button:has-text("Cancelar")').click();
      await page.waitForTimeout(500);
    }
    
    // Intentar abrir el visor de historias
    const cardContent = tripCards.first().locator('ion-card-content');
    if (await cardContent.isVisible()) {
      await cardContent.click();
      await page.waitForTimeout(1000);
      
      // Verificar si el visor se abrió
      const storyViewer = page.locator('.story-viewer');
      if (await storyViewer.isVisible()) {
        await page.screenshot({ 
          path: 'screenshots/recuerdos-story-viewer.png',
          fullPage: false 
        });
        
        console.log('✓ Screenshot del visor de historias guardado');
        
        // Cerrar visor
        await page.locator('.close-button').click();
        await page.waitForTimeout(500);
      }
    }
  } else {
    console.log('⚠ No hay tarjetas de viaje para inspeccionar');
  }

  // Inspeccionar el mapa
  const map = page.locator('#map');
  if (await map.isVisible()) {
    await map.screenshot({ 
      path: 'screenshots/recuerdos-mapa.png' 
    });
    
    console.log('✓ Screenshot del mapa guardado');
  }
});
