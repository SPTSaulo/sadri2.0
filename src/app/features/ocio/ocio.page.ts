import { Component, inject, signal } from '@angular/core';
import { NgStyle } from '@angular/common';
import { 
  IonContent,
  IonCard,
  IonCardContent
} from '@ionic/angular';
import { DateIdeasService, DateCategory, DateContext } from '../../core/services/date-ideas.service';

@Component({
  selector: 'app-ocio',
  standalone: true,
  imports: [
    NgStyle,
    IonContent,
    IonCard,
    IonCardContent
  ],
  template: `
    <ion-content class="bg-[#F7F7F7]">
      <div class="p-4">
        <!-- Header centrado -->
        <h1 class="text-2xl font-extrabold text-gray-900 text-center mb-6">Ocio</h1>

        <!-- Tabs rediseñados con estilo pill -->
        <div class="flex gap-2 mb-6 bg-white rounded-full shadow-sm" style="padding: 0.25rem;">
          <button
            (click)="dateIdeasService.filterByCategory('planes')"
            [ngStyle]="dateIdeasService.selectedCategory() === 'planes' 
              ? {'padding': '0.75rem 1rem', 'border-radius': '9999px', 'background': '#FF6B6B', 'color': 'white', 'font-weight': '600', 'font-size': '0.875rem', 'transition': 'all 0.2s', 'box-shadow': '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)', 'flex': '1'}
              : {'padding': '0.75rem 1rem', 'border-radius': '9999px', 'color': '#4B5563', 'font-weight': '500', 'font-size': '0.875rem', 'transition': 'all 0.2s', 'flex': '1', 'background': 'transparent'}">
            Planes
          </button>
          <button
            (click)="dateIdeasService.filterByCategory('peliculas')"
            [ngStyle]="dateIdeasService.selectedCategory() === 'peliculas' 
              ? {'padding': '0.75rem 1rem', 'border-radius': '9999px', 'background': '#FF6B6B', 'color': 'white', 'font-weight': '600', 'font-size': '0.875rem', 'transition': 'all 0.2s', 'box-shadow': '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)', 'flex': '1'}
              : {'padding': '0.75rem 1rem', 'border-radius': '9999px', 'color': '#4B5563', 'font-weight': '500', 'font-size': '0.875rem', 'transition': 'all 0.2s', 'flex': '1', 'background': 'transparent'}">
            Películas
          </button>
          <button
            (click)="dateIdeasService.filterByCategory('libros')"
            [ngStyle]="dateIdeasService.selectedCategory() === 'libros' 
              ? {'padding': '0.75rem 1rem', 'border-radius': '9999px', 'background': '#FF6B6B', 'color': 'white', 'font-weight': '600', 'font-size': '0.875rem', 'transition': 'all 0.2s', 'box-shadow': '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)', 'flex': '1'}
              : {'padding': '0.75rem 1rem', 'border-radius': '9999px', 'color': '#4B5563', 'font-weight': '500', 'font-size': '0.875rem', 'transition': 'all 0.2s', 'flex': '1', 'background': 'transparent'}">
            Libros
          </button>
        </div>

        <!-- Filtros con mejor espaciado y más premium - Solo para Planes -->
        @if (dateIdeasService.selectedCategory() === 'planes') {
          <div class="flex gap-2.5 mb-8 justify-center flex-wrap">
            <button
              (click)="toggleContext('en_casa')"
              [ngStyle]="dateIdeasService.isContextSelected('en_casa') 
                ? {'padding': '0.625rem 1.5rem', 'border-radius': '9999px', 'background': '#FF6B6B', 'color': 'white', 'font-weight': '600', 'font-size': '0.875rem', 'box-shadow': '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)', 'transition': 'all 0.2s', 'transform': 'scale(1.05)'}
                : {'padding': '0.625rem 1.5rem', 'border-radius': '9999px', 'background': 'white', 'color': '#4B5563', 'font-weight': '500', 'font-size': '0.875rem', 'box-shadow': '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)', 'transition': 'all 0.2s'}">
              En casa
            </button>
            <button
              (click)="toggleContext('fuera')"
              [ngStyle]="dateIdeasService.isContextSelected('fuera') 
                ? {'padding': '0.625rem 1.5rem', 'border-radius': '9999px', 'background': '#FF6B6B', 'color': 'white', 'font-weight': '600', 'font-size': '0.875rem', 'box-shadow': '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)', 'transition': 'all 0.2s', 'transform': 'scale(1.05)'}
                : {'padding': '0.625rem 1.5rem', 'border-radius': '9999px', 'background': 'white', 'color': '#4B5563', 'font-weight': '500', 'font-size': '0.875rem', 'box-shadow': '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)', 'transition': 'all 0.2s'}">
              Fuera
            </button>
            <button
              (click)="toggleContext('economico')"
              [ngStyle]="dateIdeasService.isContextSelected('economico') 
                ? {'padding': '0.625rem 1.5rem', 'border-radius': '9999px', 'background': '#FF6B6B', 'color': 'white', 'font-weight': '600', 'font-size': '0.875rem', 'box-shadow': '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)', 'transition': 'all 0.2s', 'transform': 'scale(1.05)'}
                : {'padding': '0.625rem 1.5rem', 'border-radius': '9999px', 'background': 'white', 'color': '#4B5563', 'font-weight': '500', 'font-size': '0.875rem', 'box-shadow': '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)', 'transition': 'all 0.2s'}">
              Económico
            </button>
          </div>
        }

        <!-- Ruleta de Citas -->
        <ion-card class="rounded-3xl mb-4 shadow-lg">
          <ion-card-content class="py-8">
            <h2 class="ruleta-title">Ruleta de Citas</h2>
            <div class="flex justify-center mb-6">
              <div class="relative">
                <!-- Círculo de ruleta con color salmón -->
                <button 
                  (click)="spinRoulette()"
                  [class]="'w-48 h-48 flex items-center justify-center text-white shadow-2xl hover:scale-105 transition-transform' + (isSpinning() ? ' spinning' : '')"
                  style="border-radius: 50%; background: linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%);">
                  <div class="text-center">
                    @if (rouletteResult() && !isSpinning()) {
                      <div class="text-lg font-bold">{{rouletteResult()?.title}}</div>
                      @if (rouletteResult()?.emoji) {
                        <div class="text-4xl mt-2">{{rouletteResult()?.emoji}}</div>
                      }
                    } @else {
                      <div class="text-2xl font-bold mb-1">¡Girar</div>
                      <div class="text-2xl font-bold">Ruleta!</div>
                      <div class="text-3xl mt-2">🎲</div>
                    }
                  </div>
                </button>
                <!-- Estrellas decorativas -->
                <div class="absolute -top-2 -left-2 text-3xl">✨</div>
                <div class="absolute -bottom-2 -right-2 text-3xl">✨</div>
                <div class="absolute top-8 -right-4 text-2xl">✨</div>
                <div class="absolute bottom-8 -left-4 text-2xl">✨</div>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- Ideas de planes -->
        <div class="grid grid-cols-2 gap-3 mb-20">
          @for (idea of dateIdeasService.filteredIdeas(); track idea.id) {
            <ion-card class="rounded-2xl shadow-md m-0">
              <ion-card-content class="p-4">
                @if (idea.emoji) {
                  <div class="text-3xl mb-2">{{idea.emoji}}</div>
                }
                <div class="text-sm font-semibold mb-1">{{idea.title}}</div>
                @if (idea.description) {
                  <div class="text-xs text-gray-500">{{idea.description}}</div>
                }
              </ion-card-content>
            </ion-card>
          } @empty {
            <div class="col-span-2 text-center text-gray-400 py-8">
              No hay ideas todavía. ¡Añade una!
            </div>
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
    .ruleta-title {
      font-size: 1.25rem;
      font-weight: 900;
      text-align: center;
      margin-bottom: 1.5rem;
      color: #111827;
    }
    
    @keyframes spin {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(1080deg); /* 3 vueltas completas */
      }
    }
    
    .spinning {
      animation: spin 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
      pointer-events: none; /* Evitar clicks durante la animación */
    }
  `]
})
export class OcioPage {
  readonly dateIdeasService = inject(DateIdeasService);
  rouletteResult = signal<any>(null);
  isSpinning = signal(false);

  toggleContext(context: DateContext) {
    this.dateIdeasService.toggleContext(context);
  }

  spinRoulette() {
    if (this.isSpinning()) return; // Evitar múltiples clicks durante la animación
    
    const idea = this.dateIdeasService.getRandomIdea();
    if (!idea) {
      // Si no hay ideas, usar un plan por defecto
      const defaultIdea = {
        id: 'temp',
        title: 'Cena romántica',
        emoji: '🍝',
        category: 'planes' as DateCategory,
        context: 'fuera' as DateContext
      };
      
      this.isSpinning.set(true);
      
      setTimeout(() => {
        this.rouletteResult.set(defaultIdea);
        this.isSpinning.set(false);
      }, 1500);
      
      setTimeout(() => this.rouletteResult.set(null), 6500);
      return;
    }
    
    this.isSpinning.set(true);
    
    // Después de 1.5s mostrar el resultado
    setTimeout(() => {
      this.rouletteResult.set(idea);
      this.isSpinning.set(false);
    }, 1500);
    
    // Limpiar el resultado después de 5s
    setTimeout(() => this.rouletteResult.set(null), 6500);
  }
}
