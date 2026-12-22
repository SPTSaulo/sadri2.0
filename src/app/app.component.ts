import { Component } from '@angular/core';
import { IonApp, IonTabs, IonTabBar, IonTabButton, IonLabel, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { home, sparkles, camera, wallet } from 'ionicons/icons';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonTabs, IonTabBar, IonTabButton, IonLabel, IonIcon],
  template: `
    <ion-app>
      <ion-tabs>
        <ion-tab-bar slot="bottom">
          <ion-tab-button tab="home" href="/home">
            <ion-icon name="home"></ion-icon>
            <ion-label>Inicio</ion-label>
          </ion-tab-button>
          
          <ion-tab-button tab="ocio" href="/ocio">
            <ion-icon name="sparkles"></ion-icon>
            <ion-label>Ocio</ion-label>
          </ion-tab-button>
          
          <ion-tab-button tab="recuerdos" href="/recuerdos">
            <ion-icon name="camera"></ion-icon>
            <ion-label>Recuerdos</ion-label>
          </ion-tab-button>
          
          <ion-tab-button tab="gastos" href="/gastos">
            <ion-icon name="wallet"></ion-icon>
            <ion-label>Gastos</ion-label>
          </ion-tab-button>
        </ion-tab-bar>
      </ion-tabs>
    </ion-app>
  `
})
export class AppComponent {
  constructor() {
    addIcons({ home, sparkles, camera, wallet });
  }
}
