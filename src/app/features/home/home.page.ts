import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonContent,
  IonCard,
  IonCardContent,
  IonCheckbox,
  IonIcon,
  IonPopover,
  IonList,
  IonItem,
  IonLabel
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, trash, chevronBack, chevronForward, ellipsisVertical, checkmarkDone, close, checkmark, calendarOutline, createOutline, trashOutline } from 'ionicons/icons';
import { FormsModule } from '@angular/forms';
import { ShoppingService } from '../../core/services/shopping.service';
import { TodoService } from '../../core/services/todo.service';
import { CalendarService, CalendarEvent } from '../../core/services/calendar.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonCard,
    IonCardContent,
    IonCheckbox,
    IonIcon,
    IonPopover,
    IonList,
    IonItem,
    IonLabel,
    FormsModule
  ],
  template: `
    <ion-content class="bg-[#F7F7F7]">
      <div class="p-4">
        <!-- Header con nombres y foto -->
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="text-2xl font-extrabold text-gray-900">¡Hola Saulo y Adri! ❤️</h1>
          </div>
          <button (click)="changeProfilePicture()" class="relative">
            @if (profilePicture()) {
              <img [src]="profilePicture()" class="w-12 h-12 rounded-full object-cover shadow-lg" />
            } @else {
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-purple-400 flex items-center justify-center text-white text-lg font-bold shadow-lg">
                S&A
              </div>
            }
          </button>
        </div>

        <!-- Tareas para hoy - Contador -->
        <ion-card class="rounded-2xl mb-3 shadow-md">
          <ion-card-content class="p-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl">
                ✓
              </div>
              <div class="flex-1">
                <div class="text-sm text-gray-600">Tareas completadas hoy</div>
                <div class="text-2xl font-bold text-gray-800">{{completedTodosCount()}} / {{todoService.todos().length}}</div>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- Tareas pendientes -->
        <div class="mb-4">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-lg font-extrabold text-gray-900">Para hacer hoy</h2>
            <button 
              id="todos-menu-trigger" 
              class="text-gray-400 text-2xl leading-none p-2 hover:text-gray-600 transition-colors">
              ⋯
            </button>
          </div>
          
          @for (todo of todoService.todos(); track todo.id) {
            @if (editingTodoId() === todo.id) {
              <!-- Modo edición -->
              <div class="flex items-center gap-2 bg-white rounded-xl shadow-sm py-2.5 px-4 mb-2 border border-gray-800">
                <input
                  type="text"
                  [(ngModel)]="editingTodoText"
                  class="flex-1 text-sm outline-none border-none bg-transparent"
                  (keyup.enter)="saveTodoEdit(todo.id!)"
                  (keyup.escape)="cancelTodoEdit()"
                  (blur)="saveTodoEdit(todo.id!)"
                  autofocus />
                <button (click)="saveTodoEdit(todo.id!)" class="text-white bg-gray-800 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0">
                  <ion-icon name="checkmark"></ion-icon>
                </button>
                <button (click)="cancelTodoEdit()" class="text-gray-400 w-7 h-7 flex items-center justify-center flex-shrink-0">
                  <ion-icon name="close"></ion-icon>
                </button>
              </div>
            } @else {
              <!-- Modo normal -->
              <div class="flex items-center gap-2 bg-white rounded-xl shadow-sm py-2.5 px-4 mb-2">
                <ion-checkbox 
                  [checked]="todo.completed" 
                  (ionChange)="todoService.toggleComplete(todo.id!)"
                  color="medium"
                  style="margin: 0;">
                </ion-checkbox>
                
                <div 
                  (click)="startEditTodo(todo.id!, todo.text)"
                  [class]="todo.completed ? 'text-gray-400 line-through cursor-pointer text-sm flex-1' : 'text-gray-800 cursor-pointer text-sm flex-1'">
                  {{todo.text}}
                </div>
                
                <button (click)="todoService.deleteTodo(todo.id!)" class="text-gray-400 hover:text-red-600 w-7 h-7 flex items-center justify-center flex-shrink-0">
                  <ion-icon name="trash-outline" class="text-base"></ion-icon>
                </button>
              </div>
            }
          }

          @if (todoService.todos().length === 0) {
            <div class="text-center text-gray-400 py-4 text-sm">
              No hay tareas pendientes
            </div>
          }
          
          <!-- Botón/Input inline para añadir tarea -->
          @if (!showTodoInput()) {
            <button 
              (click)="showTodoInput.set(true)"
              class="w-full mt-2 py-2.5 px-4 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-all flex items-center justify-center gap-2 text-sm">
              <ion-icon name="add" class="text-lg"></ion-icon>
              <span>Añadir tarea</span>
            </button>
          } @else {
            <div class="w-full mt-2 flex items-center gap-2 bg-white rounded-xl shadow-sm py-2.5 px-4 border border-gray-800">
              <input
                type="text"
                [(ngModel)]="newTodoText"
                placeholder="Nueva tarea..."
                class="flex-1 text-sm outline-none border-none bg-transparent"
                (keyup.enter)="addTodoAndClose()"
                (keyup.escape)="closeTodoInput()"
                autofocus />
              <button 
                (click)="addTodoAndClose()"
                [disabled]="!newTodoText.trim()"
                class="w-7 h-7 rounded-full flex items-center justify-center transition-colors flex-shrink-0"
                [class]="newTodoText.trim() ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-400'">
                <ion-icon name="checkmark" class="text-base"></ion-icon>
              </button>
              <button 
                (click)="closeTodoInput()"
                class="w-7 h-7 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center flex-shrink-0">
                <ion-icon name="close" class="text-base"></ion-icon>
              </button>
            </div>
          }
        </div>

        <!-- Popover menú de tareas -->
        <ion-popover trigger="todos-menu-trigger" [dismissOnSelect]="true">
          <ng-template>
            <ion-list class="py-1">
              <ion-item 
                button 
                (click)="deleteCompletedTodos()"
                [disabled]="!hasCompletedTodos()"
                lines="none"
                class="text-sm">
                <ion-label class="py-2.5 text-sm text-gray-700">
                  Eliminar completadas
                </ion-label>
              </ion-item>
              
              <ion-item 
                button 
                (click)="deleteAllTodos()"
                [disabled]="todoService.todos().length === 0"
                lines="none"
                class="text-sm">
                <ion-label class="py-2.5 text-sm text-red-600">
                  Borrar todas
                </ion-label>
              </ion-item>
            </ion-list>
          </ng-template>
        </ion-popover>

        <!-- Fechas clave - CALENDARIO MEJORADO -->
        <div class="mb-4">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-lg font-extrabold text-gray-900">Fechas clave</h2>
            <button class="text-gray-400 text-2xl">
              <ion-icon name="calendar-outline"></ion-icon>
            </button>
          </div>
          
          <ion-card class="rounded-2xl shadow-md">
            <ion-card-content class="p-4">
              <!-- Navegación de meses -->
              <div class="flex items-center justify-between mb-3">
                <button (click)="previousMonth()" class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                  <ion-icon name="chevron-back" class="text-gray-600"></ion-icon>
                </button>
                <div class="font-bold text-gray-800">{{monthName()}} {{currentYear()}}</div>
                <button (click)="nextMonth()" class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                  <ion-icon name="chevron-forward" class="text-gray-600"></ion-icon>
                </button>
              </div>

              <!-- Mini calendario -->
              <div class="text-xs mb-3">
                <div class="grid grid-cols-7 gap-1 mb-2">
                  <div class="text-gray-400 w-8 text-center font-semibold">L</div>
                  <div class="text-gray-400 w-8 text-center font-semibold">M</div>
                  <div class="text-gray-400 w-8 text-center font-semibold">X</div>
                  <div class="text-gray-400 w-8 text-center font-semibold">J</div>
                  <div class="text-gray-400 w-8 text-center font-semibold">V</div>
                  <div class="text-gray-400 w-8 text-center font-semibold">S</div>
                  <div class="text-gray-400 w-8 text-center font-semibold">D</div>
                </div>
                <div class="grid grid-cols-7 gap-1">
                  @for (day of calendarDays(); track $index) {
                    @if (day === 0) {
                      <div class="w-8 h-8"></div>
                    } @else {
                      <button 
                        (click)="selectDay(day)"
                        [class]="getDayClasses(day)"
                        class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors relative">
                        {{day}}
                        @if (hasEventsOnDay(day)) {
                          <div class="absolute bottom-0.5 flex gap-0.5">
                            @for (event of getEventsByDay(day); track event.id) {
                              <div 
                                [class]="getEventColorClass(event.owner)">
                              </div>
                            }
                          </div>
                        }
                      </button>
                    }
                  }
                </div>
              </div>

              <!-- Leyenda de categorías -->
              <div class="flex gap-3 text-xs text-gray-600 mb-3 pb-3 border-b border-gray-200">
                <div class="flex items-center gap-1.5">
                  <div class="w-2 h-2 rounded-full bg-blue-400"></div>
                  <span>Él</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <div class="w-2 h-2 rounded-full bg-pink-400"></div>
                  <span>Ella</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <div class="w-2 h-2 rounded-full bg-purple-400"></div>
                  <span>Ambos</span>
                </div>
              </div>

              <!-- Eventos del día seleccionado -->
              @if (selectedDay()) {
                <div class="mb-3">
                  <div class="text-xs font-semibold text-gray-600 mb-2">
                    {{getDayName(selectedDay()!)}}, {{selectedDay()}} de {{monthName()}}
                  </div>
                  
                  @for (event of selectedDayEvents(); track event.id) {
                    <div class="flex items-start gap-2 mb-2 p-2 rounded-lg hover:bg-gray-50">
                      <div [class]="getEventDotClass(event.owner)"></div>
                      <div class="flex-1 min-w-0">
                        <div class="text-sm font-medium text-gray-800">{{event.description}}</div>
                        <div class="text-xs text-gray-500">{{getEventOwnerLabel(event.owner)}}</div>
                      </div>
                      <div class="flex gap-1 flex-shrink-0">
                        <button (click)="editEvent(event)" class="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-blue-600">
                          <ion-icon name="create-outline" class="text-base"></ion-icon>
                        </button>
                        <button (click)="deleteEvent(event.id!)" class="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-600">
                          <ion-icon name="trash-outline" class="text-base"></ion-icon>
                        </button>
                      </div>
                    </div>
                  }
                  
                  @if (selectedDayEvents().length === 0) {
                    <div class="text-xs text-gray-400 text-center py-2">
                      No hay eventos este día
                    </div>
                  }
                </div>
              }

              <!-- Botón añadir fecha señalada -->
              @if (selectedDay()) {
                @if (!showEventInput()) {
                  <button 
                    (click)="showEventInput.set(true)"
                    class="w-full py-2.5 px-4 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-gray-400 hover:text-gray-600 transition-all flex items-center justify-center gap-2 text-sm">
                    <ion-icon name="add" class="text-lg"></ion-icon>
                    <span>Añadir fecha señalada</span>
                  </button>
                } @else {
                  <div style="position: relative; background-color: white; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); padding: 12px; border: 1px solid #D1D5DB;">
                    <input
                      type="text"
                      [(ngModel)]="newEventDescription"
                      placeholder="Descripción del evento..."
                      class="w-full text-sm outline-none border-none bg-transparent px-1 py-1"
                      style="margin-bottom: 12px;"
                      (keyup.enter)="addEventAndClose()"
                      (keyup.escape)="closeEventInput()"
                      autofocus />
                    
                    <!-- Badges abajo a la izquierda -->
                    <div style="display: flex; gap: 6px;">
                      <button
                        type="button"
                        (click)="newEventOwner = 'mine'"
                        [ngStyle]="{
                          'background-color': newEventOwner === 'mine' ? '#3B82F6' : '#F3F4F6',
                          'color': newEventOwner === 'mine' ? 'white' : '#6B7280',
                          'padding': '6px 14px',
                          'border-radius': '9999px',
                          'font-size': '12px',
                          'font-weight': '600',
                          'border': 'none',
                          'cursor': 'pointer'
                        }">
                        Él
                      </button>
                      <button
                        type="button"
                        (click)="newEventOwner = 'theirs'"
                        [ngStyle]="{
                          'background-color': newEventOwner === 'theirs' ? '#EC4899' : '#F3F4F6',
                          'color': newEventOwner === 'theirs' ? 'white' : '#6B7280',
                          'padding': '6px 14px',
                          'border-radius': '9999px',
                          'font-size': '12px',
                          'font-weight': '600',
                          'border': 'none',
                          'cursor': 'pointer'
                        }">
                        Ella
                      </button>
                      <button
                        type="button"
                        (click)="newEventOwner = 'both'"
                        [ngStyle]="{
                          'background-color': newEventOwner === 'both' ? '#A855F7' : '#F3F4F6',
                          'color': newEventOwner === 'both' ? 'white' : '#6B7280',
                          'padding': '6px 14px',
                          'border-radius': '9999px',
                          'font-size': '12px',
                          'font-weight': '600',
                          'border': 'none',
                          'cursor': 'pointer'
                        }">
                        Ambos
                      </button>
                    </div>
                    
                    <!-- Botones centrados verticalmente a la derecha -->
                    <div style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); display: flex; gap: 8px;">
                      <button 
                        type="button"
                        (click)="addEventAndClose()"
                        [disabled]="!newEventDescription.trim()"
                        class="text-white bg-gray-800 w-7 h-7 flex items-center justify-center">
                        <ion-icon name="checkmark"></ion-icon>
                      </button>
                      <button 
                        type="button"
                        (click)="closeEventInput()"
                        class="text-gray-400 w-7 h-7 flex items-center justify-center">
                        <ion-icon name="close"></ion-icon>
                      </button>
                    </div>
                  </div>
                }
              }
            </ion-card-content>
          </ion-card>
        </div>

        <!-- Lista de la compra -->
        <div class="mb-6">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-lg font-extrabold text-gray-900">Lista de la compra</h2>
            <button 
              id="shopping-menu-trigger" 
              class="text-gray-400 text-2xl leading-none p-2 hover:text-gray-600 transition-colors">
              ⋯
            </button>
          </div>
          
          @for (item of shoppingService.items(); track item.id) {
            @if (editingShoppingId() === item.id) {
              <!-- Modo edición -->
              <div class="flex items-center gap-2 bg-white rounded-xl shadow-sm py-2.5 px-4 mb-2 border border-gray-800">
                <input
                  type="text"
                  [(ngModel)]="editingShoppingText"
                  class="flex-1 text-sm outline-none border-none bg-transparent"
                  (keyup.enter)="saveShoppingEdit(item.id!)"
                  (keyup.escape)="cancelShoppingEdit()"
                  (blur)="saveShoppingEdit(item.id!)"
                  autofocus />
                <button (click)="saveShoppingEdit(item.id!)" class="text-white bg-gray-800 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0">
                  <ion-icon name="checkmark"></ion-icon>
                </button>
                <button (click)="cancelShoppingEdit()" class="text-gray-400 w-7 h-7 flex items-center justify-center flex-shrink-0">
                  <ion-icon name="close"></ion-icon>
                </button>
              </div>
            } @else {
              <!-- Modo normal -->
              <div class="flex items-center gap-2 bg-white rounded-xl shadow-sm py-2.5 px-4 mb-2">
                <ion-checkbox 
                  [checked]="item.completed" 
                  (ionChange)="shoppingService.toggleComplete(item.id!)"
                  color="medium"
                  style="margin: 0;">
                </ion-checkbox>
                
                <div 
                  (click)="startEditShopping(item.id!, item.text)"
                  [class]="item.completed ? 'text-gray-400 line-through cursor-pointer text-sm flex-1' : 'text-gray-800 cursor-pointer text-sm flex-1'">
                  {{item.text}}
                </div>
                
                <button (click)="shoppingService.deleteItem(item.id!)" class="text-gray-400 hover:text-red-600 w-7 h-7 flex items-center justify-center flex-shrink-0">
                  <ion-icon name="trash-outline" class="text-base"></ion-icon>
                </button>
              </div>
            }
          }

          @if (shoppingService.items().length === 0) {
            <div class="text-center text-gray-400 py-4 text-sm">
              No hay items en la lista
            </div>
          }
          
          <!-- Botón/Input inline para añadir item -->
          @if (!showShoppingInput()) {
            <button 
              (click)="showShoppingInput.set(true)"
              class="w-full mt-2 py-2.5 px-4 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-all flex items-center justify-center gap-2 text-sm">
              <ion-icon name="add" class="text-lg"></ion-icon>
              <span>Añadir a la lista</span>
            </button>
          } @else {
            <div class="w-full mt-2 flex items-center gap-2 bg-white rounded-xl shadow-sm py-2.5 px-4 border border-gray-800">
              <input
                type="text"
                [(ngModel)]="newShoppingText"
                placeholder="Nuevo item..."
                class="flex-1 text-sm outline-none border-none bg-transparent"
                (keyup.enter)="addShoppingAndClose()"
                (keyup.escape)="closeShoppingInput()"
                autofocus />
              <button 
                (click)="addShoppingAndClose()"
                [disabled]="!newShoppingText.trim()"
                class="w-7 h-7 rounded-full flex items-center justify-center transition-colors flex-shrink-0"
                [class]="newShoppingText.trim() ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-400'">
                <ion-icon name="checkmark" class="text-base"></ion-icon>
              </button>
              <button 
                (click)="closeShoppingInput()"
                class="w-7 h-7 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center flex-shrink-0">
                <ion-icon name="close" class="text-base"></ion-icon>
              </button>
            </div>
          }
        </div>

        <!-- Popover menú de compras -->
        <ion-popover trigger="shopping-menu-trigger" [dismissOnSelect]="true">
          <ng-template>
            <ion-list class="py-1">
              <ion-item 
                button 
                (click)="deleteCompletedShoppingItems()"
                [disabled]="!hasCompletedShoppingItems()"
                lines="none"
                class="text-sm">
                <ion-label class="py-2.5 text-sm text-gray-700">
                  Eliminar completados
                </ion-label>
              </ion-item>
              
              <ion-item 
                button 
                (click)="deleteAllShoppingItems()"
                [disabled]="shoppingService.items().length === 0"
                lines="none"
                class="text-sm">
                <ion-label class="py-2.5 text-sm text-red-600">
                  Borrar toda la lista
                </ion-label>
              </ion-item>
            </ion-list>
          </ng-template>
        </ion-popover>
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
export class HomePage {
  readonly shoppingService = inject(ShoppingService);
  readonly todoService = inject(TodoService);
  readonly calendarService = inject(CalendarService);

  profilePicture = signal<string | null>(null);
  
  // Estado de inputs transformables
  showTodoInput = signal(false);
  showShoppingInput = signal(false);
  newTodoText = '';
  newShoppingText = '';
  
  // Estado de edición inline
  editingTodoId = signal<string | null>(null);
  editingTodoText = '';
  editingShoppingId = signal<string | null>(null);
  editingShoppingText = '';
  
  // Estado del calendario
  showEventInput = signal(false);
  newEventDescription = '';
  newEventOwner: 'mine' | 'theirs' | 'both' = 'both';
  editingEventId = signal<string | null>(null);
  
  currentMonth = signal(new Date().getMonth());
  currentYear = signal(new Date().getFullYear());
  selectedDay = signal<number | null>(new Date().getDate());

  monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  monthName = computed(() => this.monthNames[this.currentMonth()]);

  calendarDays = computed(() => {
    const year = this.currentYear();
    const month = this.currentMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    const offset = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1;

    const days: number[] = [];
    for (let i = 0; i < offset; i++) {
      days.push(0);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  });

  selectedDayEvents = computed(() => {
    if (!this.selectedDay()) return [];
    const dateStr = this.currentYear() + '-' + String(this.currentMonth() + 1).padStart(2, '0') + '-' + String(this.selectedDay()).padStart(2, '0');
    return this.calendarService.getEventsByDate(dateStr);
  });

  completedTodosCount = computed(() => {
    return this.todoService.todos().filter((t: any) => t.completed).length;
  });

  constructor() {
    addIcons({ add, trash, chevronBack, chevronForward, ellipsisVertical, checkmarkDone, close, checkmark, calendarOutline, createOutline, trashOutline });
  }

  getDayClasses(day: number): string {
    const isSelected = this.selectedDay() === day;
    const isToday = this.isToday(day);

    if (isSelected) {
      return 'bg-gray-700 text-white';
    } else if (isToday) {
      return 'bg-gray-200 text-gray-800 hover:bg-gray-300';
    } else {
      return 'text-gray-700 hover:bg-gray-100';
    }
  }

  isToday(day: number): boolean {
    const today = new Date();
    return today.getDate() === day && 
           today.getMonth() === this.currentMonth() && 
           today.getFullYear() === this.currentYear();
  }

  previousMonth() {
    if (this.currentMonth() === 0) {
      this.currentMonth.set(11);
      this.currentYear.update(y => y - 1);
    } else {
      this.currentMonth.update(m => m - 1);
    }
    this.selectedDay.set(null);
  }

  nextMonth() {
    if (this.currentMonth() === 11) {
      this.currentMonth.set(0);
      this.currentYear.update(y => y + 1);
    } else {
      this.currentMonth.update(m => m + 1);
    }
    this.selectedDay.set(null);
  }

  selectDay(day: number) {
    if (this.selectedDay() === day) {
      this.selectedDay.set(null);
      this.showEventInput.set(false);
    } else {
      this.selectedDay.set(day);
      this.showEventInput.set(false);
    }
  }

  getDayName(day: number): string {
    const date = new Date(this.currentYear(), this.currentMonth(), day);
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[date.getDay()];
  }

  hasEventsOnDay(day: number): boolean {
    const dateStr = this.currentYear() + '-' + String(this.currentMonth() + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    return this.calendarService.getEventsByDate(dateStr).length > 0;
  }

  getEventsByDay(day: number): CalendarEvent[] {
    const dateStr = this.currentYear() + '-' + String(this.currentMonth() + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    return this.calendarService.getEventsByDate(dateStr);
  }

  getEventColorClass(owner: 'mine' | 'theirs' | 'both'): string {
    switch (owner) {
      case 'mine':
        return 'w-1 h-1 rounded-full bg-blue-400';
      case 'theirs':
        return 'w-1 h-1 rounded-full bg-pink-400';
      case 'both':
        return 'w-1 h-1 rounded-full bg-purple-400';
    }
  }

  getEventDotClass(owner: 'mine' | 'theirs' | 'both'): string {
    switch (owner) {
      case 'mine':
        return 'w-2 h-2 rounded-full bg-blue-400 mt-1.5 flex-shrink-0';
      case 'theirs':
        return 'w-2 h-2 rounded-full bg-pink-400 mt-1.5 flex-shrink-0';
      case 'both':
        return 'w-2 h-2 rounded-full bg-purple-400 mt-1.5 flex-shrink-0';
    }
  }

  getEventOwnerLabel(owner: 'mine' | 'theirs' | 'both'): string {
    switch (owner) {
      case 'mine':
        return 'Evento de él';
      case 'theirs':
        return 'Evento de ella';
      case 'both':
        return 'Evento de ambos';
    }
  }

  addEventAndClose() {
    if (!this.newEventDescription.trim() || !this.selectedDay()) return;

    const dateStr = this.currentYear() + '-' + String(this.currentMonth() + 1).padStart(2, '0') + '-' + String(this.selectedDay()).padStart(2, '0');
    
    if (this.editingEventId()) {
      // Modo edición: actualizar evento existente
      this.calendarService.updateEvent(this.editingEventId()!, {
        description: this.newEventDescription.trim(),
        owner: this.newEventOwner
      });
    } else {
      // Modo creación: crear nuevo evento
      this.calendarService.addEvent({
        description: this.newEventDescription.trim(),
        date: dateStr,
        allDay: true,
        owner: this.newEventOwner
      });
    }

    this.closeEventInput();
  }

  closeEventInput() {
    this.showEventInput.set(false);
    this.editingEventId.set(null);
    this.newEventDescription = '';
    this.newEventOwner = 'both';
  }

  editEvent(event: CalendarEvent) {
    // Por ahora solo abrimos el input con los datos
    this.newEventDescription = event.description;
    this.newEventOwner = event.owner;
    this.editingEventId.set(event.id!);
    this.showEventInput.set(true);
  }

  deleteEvent(eventId: string) {
    this.calendarService.deleteEvent(eventId);
  }

  changeProfilePicture() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: Event) => this.onFileSelected(e);
    input.click();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      
      reader.onload = (e: ProgressEvent<FileReader>) => {
        if (e.target?.result) {
          this.profilePicture.set(e.target.result as string);
        }
      };
      
      reader.readAsDataURL(file);
    }
  }

  addTodo() {
    const text = this.newTodoText.trim();
    if (text) {
      this.todoService.addTodo(text);
      this.newTodoText = '';
    }
  }

  addTodoAndClose() {
    this.addTodo();
    if (this.newTodoText === '') {
      this.showTodoInput.set(false);
    }
  }

  closeTodoInput() {
    this.showTodoInput.set(false);
    this.newTodoText = '';
  }

  startEditTodo(id: string, text: string) {
    this.editingTodoId.set(id);
    this.editingTodoText = text;
  }

  saveTodoEdit(id: string) {
    const text = this.editingTodoText.trim();
    if (text && text !== '') {
      this.todoService.updateTodo(id, text);
    }
    this.cancelTodoEdit();
  }

  cancelTodoEdit() {
    this.editingTodoId.set(null);
    this.editingTodoText = '';
  }

  addShoppingItem() {
    const text = this.newShoppingText.trim();
    if (text) {
      this.shoppingService.addItem(text);
      this.newShoppingText = '';
    }
  }

  addShoppingAndClose() {
    this.addShoppingItem();
    if (this.newShoppingText === '') {
      this.showShoppingInput.set(false);
    }
  }

  closeShoppingInput() {
    this.showShoppingInput.set(false);
    this.newShoppingText = '';
  }

  startEditShopping(id: string, text: string) {
    this.editingShoppingId.set(id);
    this.editingShoppingText = text;
  }

  saveShoppingEdit(id: string) {
    const text = this.editingShoppingText.trim();
    if (text && text !== '') {
      this.shoppingService.updateItem(id, text);
    }
    this.cancelShoppingEdit();
  }

  cancelShoppingEdit() {
    this.editingShoppingId.set(null);
    this.editingShoppingText = '';
  }

  hasCompletedTodos(): boolean {
    return this.todoService.todos().some((t: any) => t.completed);
  }

  hasCompletedShoppingItems(): boolean {
    return this.shoppingService.items().some((i: any) => i.completed);
  }

  deleteCompletedTodos() {
    const completedTodos = this.todoService.todos().filter((t: any) => t.completed);
    completedTodos.forEach((todo: any) => {
      if (todo.id) {
        this.todoService.deleteTodo(todo.id);
      }
    });
  }

  deleteAllTodos() {
    const allTodos = this.todoService.todos();
    if (allTodos.length === 0) return;
    
    if (confirm(`¿Borrar todas las ${allTodos.length} tareas? Esta acción no se puede deshacer.`)) {
      allTodos.forEach((todo: any) => {
        if (todo.id) {
          this.todoService.deleteTodo(todo.id);
        }
      });
    }
  }

  deleteCompletedShoppingItems() {
    const completedItems = this.shoppingService.items().filter((i: any) => i.completed);
    completedItems.forEach((item: any) => {
      if (item.id) {
        this.shoppingService.deleteItem(item.id);
      }
    });
  }

  deleteAllShoppingItems() {
    const allItems = this.shoppingService.items();
    if (allItems.length === 0) return;
    
    if (confirm(`¿Borrar todos los ${allItems.length} items de la lista? Esta acción no se puede deshacer.`)) {
      allItems.forEach((item: any) => {
        if (item.id) {
          this.shoppingService.deleteItem(item.id);
        }
      });
    }
  }
}
