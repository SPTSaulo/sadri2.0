import { Component, inject } from '@angular/core';
import { 
  IonContent,
  IonCard,
  IonCardContent,
  IonButton,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cart, film } from 'ionicons/icons';
import { ExpenseService } from '../../core/services/expense.service';

@Component({
  selector: 'app-gastos',
  standalone: true,
  imports: [
    IonContent,
    IonCard,
    IonCardContent,
    IonButton,
    IonIcon
  ],
  template: `
    <ion-content class="bg-[#F7F7F7]">
      <div class="p-4">
        <h1 class="text-2xl font-extrabold text-gray-900 mb-4">Gastos Compartidos</h1>

        <!-- Balance Card -->
        <div class="mb-6">
          <h2 class="text-base font-extrabold text-gray-900 mb-3">Balance</h2>
          <ion-card class="rounded-3xl shadow-lg m-0 overflow-hidden">
            @if (expenseService.balance().isBalanced) {
              <div class="bg-gradient-to-br from-green-400 to-emerald-400 p-6 text-white text-center">
                <div class="text-4xl font-bold mb-2">✓</div>
                <div class="text-xl font-semibold">¡Estáis en paz!</div>
              </div>
            } @else {
              <div class="bg-gradient-to-br from-teal-400 to-cyan-400 p-6 text-white text-center">
                @if (expenseService.balance().owedBy && expenseService.balance().owedTo) {
                  <div class="text-sm mb-2 opacity-90">
                    {{expenseService.balance().owedBy}} le debe a {{expenseService.balance().owedTo}}
                  </div>
                  <div class="text-4xl font-bold mb-4">{{expenseService.balance().amount.toFixed(2)}} €</div>
                  <ion-button 
                    expand="block" 
                    (click)="settleDebts()"
                    style="--background: #FF6B6B; --background-activated: #FF5252;" 
                    class="rounded-full">
                    Saldar deudas
                  </ion-button>
                }
              </div>
            }
          </ion-card>
        </div>

        <!-- Historial de gastos -->
        <div class="mb-20">
          <h2 class="text-base font-extrabold text-gray-900 mb-3">Historial de gastos</h2>

          @for (expense of expenseService.expenses(); track expense.id) {
            <ion-card class="rounded-2xl mb-2 shadow-md">
              <ion-card-content class="py-3 px-4">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center"
                         [class]="getCategoryClass(expense.category)">
                      <ion-icon [name]="getCategoryIcon(expense.category)" class="text-xl"></ion-icon>
                    </div>
                    <div>
                      <div class="font-semibold text-sm">{{expense.description}} - {{expense.paidBy}}</div>
                      <div class="text-xs text-gray-500">pagó {{expense.amount}}€</div>
                    </div>
                  </div>
                  <div class="font-bold">{{expense.amount}}€</div>
                </div>
              </ion-card-content>
            </ion-card>
          } @empty {
            <ion-card class="rounded-2xl shadow-md">
              <ion-card-content class="text-center text-gray-400 py-6">
                No hay gastos registrados todavía
              </ion-card-content>
            </ion-card>
          }
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
    ion-card {
      --background: white;
    }
  `]
})
export class GastosPage {
  readonly expenseService = inject(ExpenseService);

  constructor() {
    addIcons({ cart, film });
  }

  getCategoryClass(category: string): string {
    const classes: Record<string, string> = {
      comida: 'bg-yellow-100 text-yellow-600',
      transporte: 'bg-blue-100 text-blue-600',
      ocio: 'bg-purple-100 text-purple-600',
      hogar: 'bg-green-100 text-green-600',
      otro: 'bg-gray-100 text-gray-600'
    };
    return classes[category] || classes['otro'];
  }

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      comida: 'cart',
      transporte: 'car',
      ocio: 'film',
      hogar: 'home',
      otro: 'ellipsis-horizontal'
    };
    return icons[category] || icons['otro'];
  }

  async settleDebts() {
    const balance = this.expenseService.balance();
    if (balance.owedBy && confirm('¿Confirmas que ' + balance.owedBy + ' ha saldado ' + balance.amount.toFixed(2) + '€?')) {
      await this.expenseService.settleDebts(balance.owedBy);
    }
  }
}
