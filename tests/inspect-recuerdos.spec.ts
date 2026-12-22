import { test } from '@playwright/test';

test('Inspeccionar página de Recuerdos', async ({ page, context }) => {
  await context.clearCookies();
  
  await page.goto('http://localhost:4200/recuerdos', { 
    waitUntil: 'domcontentloaded',
    timeout: 15000 
  });
  
  await page.waitForTimeout(3000); // Esperar a que el mapa cargue
  
  // Capturar screenshot
  await page.screenshot({ 
    path: 'tests/screenshots/recuerdos-current.png', 
    fullPage: true 
  });
  
  // Inspeccionar el DOM
  const pageStructure = await page.evaluate(() => {
    const header = document.querySelector('h1');
    const mapContainer = document.querySelector('[id*="map"], [class*="map"], .leaflet-container');
    const tripCards = document.querySelectorAll('ion-card');
    const fab = document.querySelector('ion-fab');
    
    return {
      hasHeader: !!header,
      headerText: header?.textContent,
      hasMap: !!mapContainer,
      mapClasses: mapContainer?.className,
      mapId: mapContainer?.id,
      mapSize: mapContainer ? {
        width: (mapContainer as HTMLElement).offsetWidth,
        height: (mapContainer as HTMLElement).offsetHeight
      } : null,
      tripCardsCount: tripCards.length,
      hasFab: !!fab,
      bodyHTML: document.body.innerHTML.substring(0, 2000)
    };
  });
  
  console.log('📊 Estructura de Recuerdos:');
  console.log(JSON.stringify(pageStructure, null, 2));
  
  // Capturar errores de consola
  const consoleMessages: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      consoleMessages.push(`[${msg.type()}] ${msg.text()}`);
    }
  });
  
  await page.waitForTimeout(2000);
  
  if (consoleMessages.length > 0) {
    console.log('\n⚠️ Errores/Warnings en consola:');
    consoleMessages.forEach(msg => console.log(msg));
  }
});
