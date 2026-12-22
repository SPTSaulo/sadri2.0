import { Component, input } from '@angular/core';
import { IonCard, IonCardContent } from '@ionic/angular';
import { Expense } from '@app/core/models';
import { DateUtilsService } from '@app/core/services/date-utils.service';

@Component({
  selector: 'app-expense-card',
  imports: [IonCard, IonCardContent],
  template: `
    <ion-card class="rounded-xl shadow-sm">
      <ion-card-content class="flex items-center gap-4 p-4">
        <div class="text-2xl">{{getCategoryIcon(expense().category)}}</div>
        <div class="flex-1">
          <p class="font-medium">{{expense().description}}</p>
          <p class="text-sm text-gray-500">Pagado por {{expense().paidBy}}</p>
        </div>
        <div class="text-right">
          <p class="font-semibold">{{formatCurrency(expense().amount)}}</p>
          <p class="text-xs text-gray-500">{{dateUtils.formatDate(expense().createdAt)}}</p>
        </div>
      </ion-card-content>
    </ion-card>
  `
})
export class ExpenseCardComponent {
  expense = input.required<Expense>();
  constructor(public dateUtils: DateUtilsService) {}

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      super: '🛒',
      cine: '🎬',
      restaurante: '🍽️',
      transporte: '🚗',
      otro: '📄'
    };
    return icons[category] || '📄';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);
  }
}
