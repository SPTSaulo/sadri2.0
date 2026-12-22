import { Component, input, output } from '@angular/core';
import { IonCard, IonCardContent, IonCheckbox } from '@ionic/angular';
import { ShoppingItem } from '@app/core/models';

@Component({
  selector: 'app-shopping-card',
  imports: [IonCard, IonCardContent, IonCheckbox],
  template: `
    <ion-card class="rounded-xl shadow-sm">
      <ion-card-content class="flex items-center gap-3 p-4">
        <ion-checkbox 
          [checked]="item().completed" 
          (ionChange)="toggleComplete.emit(item().id)">
        </ion-checkbox>
        <span 
          [class.line-through]="item().completed" 
          [class.text-gray-400]="item().completed">
          {{ item().description }}
        </span>
      </ion-card-content>
    </ion-card>
  `
})
export class ShoppingCardComponent {
  item = input.required<ShoppingItem>();
  toggleComplete = output<string>();
}
