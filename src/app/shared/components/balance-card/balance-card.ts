import { Component, input, output } from '@angular/core';
import { IonCard, IonButton } from '@ionic/angular';
import { Balance } from '@app/core/models';

@Component({
  selector: 'app-balance-card',
  imports: [IonCard, IonButton],
  template: `
    <ion-card class="rounded-2xl shadow-lg bg-gradient-to-br from-green-50 to-blue-50 p-6">
      @if (balance().isBalanced) {
        <div class="text-center">
          <p class="text-2xl mb-2">🎉</p>
          <p class="text-lg font-semibold">¡Todo saldado!</p>
        </div>
      } @else {
        <div class="text-center">
          <p class="text-sm text-gray-600 mb-2">Balance actual</p>
          <p class="text-2xl font-bold mb-1">{{formatCurrency(balance().amount)}}</p>
          <p class="text-sm text-gray-600 mb-4">
            {{balance().owedBy}} debe a {{balance().owedTo}}
          </p>
          <ion-button expand="block" (click)="settleDebts.emit()">
            Saldar deudas
          </ion-button>
        </div>
      }
    </ion-card>
  `
})
export class BalanceCard {
  balance = input.required<Balance>();
  settleDebts = output<void>();

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);
  }
}