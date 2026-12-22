import { Component, signal, AfterViewInit, OnDestroy, ElementRef, ViewChild, inject, effect } from '@angular/core';
import { NgStyle, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent,
  IonCard,
  IonCardContent,
  IonFab,
  IonFabButton,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, ellipsisVertical, close, image, trashOutline } from 'ionicons/icons';
import * as L from 'leaflet';
import { TripService, Trip } from '../../core/services/trip.service';
import { MapPinService, MapPin } from '../../core/services/map-pin.service';

@Component({
  selector: 'app-recuerdos',
  standalone: true,
  imports: [
    NgStyle,
    CommonModule,
    FormsModule,
    IonContent,
    IonCard,
    IonCardContent,
    IonFab,
    IonFabButton,
    IonIcon
  ],
  template: `
    <ion-content class="bg-[#F7F7F7]">
      <div class="p-4">
        <!-- Título principal -->
        <h1 class="text-2xl font-black text-gray-900 text-center mb-4">Nuestros Viajes</h1>

        <!-- Mapa interactivo de Leaflet -->
        <ion-card class="rounded-3xl mb-6 overflow-hidden shadow-lg relative" style="height: 200px; width: 100%;">
          <div #mapContainer id="map" style="height: 200px; width: 100%; position: relative;"></div>
          
          <!-- Botón de toggle modo añadir chincheta -->
          <button 
            (click)="toggleAddPinMode()"
            [ngStyle]="addingPinMode() 
              ? {'position': 'absolute', 'top': '12px', 'right': '12px', 'width': '44px', 'height': '44px', 'border-radius': '50%', 'background': '#FF6B6B', 'display': 'flex', 'align-items': 'center', 'justify-content': 'center', 'box-shadow': '0 8px 16px rgba(255,107,107,0.4)', 'z-index': '1000', 'transition': 'all 0.3s', 'border': 'none', 'cursor': 'pointer', 'transform': 'rotate(45deg)'}
              : {'position': 'absolute', 'top': '12px', 'right': '12px', 'width': '44px', 'height': '44px', 'border-radius': '50%', 'background': 'white', 'display': 'flex', 'align-items': 'center', 'justify-content': 'center', 'box-shadow': '0 4px 12px rgba(0,0,0,0.15)', 'z-index': '1000', 'transition': 'all 0.3s', 'border': 'none', 'cursor': 'pointer', 'transform': 'rotate(0deg)'}">
            <ion-icon name="add" [ngStyle]="addingPinMode() ? {'color': 'white', 'font-size': '28px'} : {'color': '#FF6B6B', 'font-size': '28px'}"></ion-icon>
          </button>

          <!-- Mensaje de instrucción con animación -->
          @if (addingPinMode()) {
            <div style="position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%); color: white; font-size: 13px; padding: 10px 20px; border-radius: 9999px; box-shadow: 0 4px 12px rgba(255,107,107,0.4); z-index: 1000; pointer-events: none; font-weight: 600; animation: pulse 2s ease-in-out infinite;">
              📍 Toca el mapa para añadir un lugar
            </div>
          }
          
          <!-- Overlay semi-transparente cuando está en modo añadir -->
          @if (addingPinMode()) {
            <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(255, 107, 107, 0.1); z-index: 2; pointer-events: none; animation: fadeIn 0.3s ease-in-out;"></div>
          }
        </ion-card>

        <!-- Grid de viajes - diseño similar a la referencia -->
        <div class="grid grid-cols-2 gap-4 mb-20">
          @for (trip of tripService.trips(); track trip.id) {
            <ion-card class="rounded-3xl shadow-lg m-0 overflow-hidden relative">
              <!-- Imagen o gradiente de fondo -->
              <div class="relative" (click)="openTrip(trip.id!)">
                @if (trip.photoUrls && trip.photoUrls.length > 0) {
                  <img [src]="trip.photoUrls[0]" class="h-40 w-full object-cover" />
                  
                  <!-- Badge con contador de fotos -->
                  <div class="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1">
                    <span>{{trip.photoUrls.length}} foto{{trip.photoUrls.length !== 1 ? 's' : ''}}</span>
                    <ion-icon name="image" class="text-sm"></ion-icon>
                  </div>
                } @else {
                  <div [class]="'h-40 bg-gradient-to-br ' + trip.gradient + ' flex items-center justify-center'">
                    <span class="text-5xl">{{trip.emoji}}</span>
                  </div>
                }
              </div>
              
              <!-- Información del viaje -->
              <ion-card-content class="p-4">
                <div class="font-bold text-base mb-1">{{trip.name}}</div>
                <div class="text-xs text-gray-500 mb-3">
                  @if (!trip.photoUrls || trip.photoUrls.length === 0) {
                    Sin fotos todavía
                  } @else {
                    {{trip.photoUrls.length}} foto{{trip.photoUrls.length !== 1 ? 's' : ''}}
                  }
                </div>
                
                <!-- Botones de acción -->
                <div class="flex gap-2">
                  <button
                    (click)="addPhotos($event, trip.id!)"
                    class="flex-1 text-sm font-semibold py-2.5 px-4 rounded-xl transition-all"
                    [ngStyle]="{
                      'background': 'linear-gradient(135deg, #FFB5B5 0%, #FFA0A0 100%)',
                      'color': 'white',
                      'border': 'none',
                      'box-shadow': '0 2px 8px rgba(255,181,181,0.4)',
                      'display': 'flex',
                      'align-items': 'center',
                      'justify-content': 'center',
                      'gap': '6px'
                    }">
                    <ion-icon name="add" style="font-size: 18px;"></ion-icon>
                    <span>Fotos</span>
                  </button>
                  
                  <button
                    (click)="confirmDeleteTrip($event, trip.id!, trip.name)"
                    class="text-sm font-semibold py-2.5 px-3.5 rounded-xl transition-all"
                    [ngStyle]="{
                      'background': '#FEF2F2',
                      'color': '#DC2626',
                      'border': 'none',
                      'display': 'flex',
                      'align-items': 'center',
                      'justify-content': 'center'
                    }">
                    <ion-icon name="trash-outline" style="font-size: 20px;"></ion-icon>
                  </button>
                </div>
              </ion-card-content>
            </ion-card>
          } @empty {
            <div class="col-span-2 text-center text-gray-400 py-12">
              <div class="text-5xl mb-3">✈️</div>
              <div class="text-base font-medium">No hay viajes todavía</div>
              <div class="text-sm mt-1">¡Añade uno con el botón +!</div>
            </div>
          }
        </div>
      </div>

      <!-- FAB Button para añadir nuevo viaje -->
      <ion-fab slot="fixed" vertical="bottom" horizontal="end" class="mb-16 mr-4">
        <ion-fab-button style="--background: #FF6B6B; --background-activated: #FF5252;" (click)="addNewTrip()">
          <ion-icon name="add"></ion-icon>
        </ion-fab-button>
      </ion-fab>
      
      <!-- Modal para añadir chincheta -->
      @if (showPinModal()) {
        <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 20px; animation: fadeIn 0.2s ease-in-out;" (click)="closePinModal()">
          <div style="background: white; border-radius: 24px; padding: 24px; max-width: 400px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.2); animation: slideUp 0.3s ease-out;" (click)="$event.stopPropagation()">
            <h2 style="font-size: 20px; font-weight: 700; color: #1F2937; margin-bottom: 8px;">Añadir ubicación</h2>
            <p style="font-size: 14px; color: #6B7280; margin-bottom: 20px;">¿A qué viaje pertenece este lugar?</p>
            
            @if (!hasTrips) {
              <div style="text-align: center; padding: 24px 0; color: #6B7280;">
                <div style="font-size: 32px; margin-bottom: 8px;">✈️</div>
                <div style="font-size: 14px;">No hay viajes todavía</div>
                <div style="font-size: 13px; margin-top: 4px;">Crea uno primero con el botón +</div>
              </div>
            } @else {
              <div style="display: flex; flex-direction: column; gap: 8px; max-height: 300px; overflow-y: auto; margin-bottom: 20px;">
                @for (trip of tripService.trips(); track trip.id) {
                  <button
                    (click)="selectTrip(trip.id!)"
                    [ngStyle]="selectedTripId === trip.id
                      ? {'padding': '12px 16px', 'border': '3px solid #FF6B6B', 'background': 'linear-gradient(135deg, #FFF5F5 0%, #FFE5E5 100%)', 'border-radius': '16px', 'display': 'flex', 'align-items': 'center', 'gap': '12px', 'cursor': 'pointer', 'transition': 'all 0.2s', 'text-align': 'left'}
                      : {'padding': '12px 16px', 'border': '2px solid #E5E7EB', 'background': 'white', 'border-radius': '16px', 'display': 'flex', 'align-items': 'center', 'gap': '12px', 'cursor': 'pointer', 'transition': 'all 0.2s', 'text-align': 'left'}">
                    <div [ngStyle]="selectedTripId === trip.id
                      ? {'font-size': '32px', 'width': '48px', 'height': '48px', 'border-radius': '12px', 'display': 'flex', 'align-items': 'center', 'justify-content': 'center', 'background': 'white', 'box-shadow': '0 2px 8px rgba(255,107,107,0.2)'}
                      : {'font-size': '32px', 'width': '48px', 'height': '48px', 'border-radius': '12px', 'display': 'flex', 'align-items': 'center', 'justify-content': 'center', 'background': '#F9FAFB'}">
                      {{trip.emoji}}
                    </div>
                    <div style="flex: 1;">
                      <div style="font-weight: 600; font-size: 15px; color: #1F2937;">{{trip.name}}</div>
                      @if (trip.photoUrls && trip.photoUrls.length > 0) {
                        <div style="font-size: 12px; color: #6B7280; margin-top: 2px;">
                          {{trip.photoUrls.length}} foto{{trip.photoUrls.length !== 1 ? 's' : ''}}
                        </div>
                      }
                    </div>
                    @if (selectedTripId === trip.id) {
                      <div style="font-size: 20px;">✓</div>
                    }
                  </button>
                }
              </div>
            }
            
            <div style="display: flex; gap: 12px; margin-top: 20px;">
              <button 
                (click)="closePinModal()"
                style="flex: 1; padding: 12px; border: 2px solid #E5E7EB; background: white; color: #6B7280; border-radius: 12px; font-weight: 600; font-size: 15px; cursor: pointer; transition: all 0.2s;">
                Cancelar
              </button>
              <button 
                (click)="confirmAddPin()"
                [disabled]="!selectedTripId"
                [style.opacity]="selectedTripId ? '1' : '0.5'"
                [style.cursor]="selectedTripId ? 'pointer' : 'not-allowed'"
                style="flex: 1; padding: 12px; border: none; background: linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%); color: white; border-radius: 12px; font-weight: 600; font-size: 15px; transition: all 0.2s; box-shadow: 0 4px 12px rgba(255,107,107,0.3);">
                Añadir 📍
              </button>
            </div>
          </div>
        </div>
      }
      
      <!-- Modal para crear viaje -->
      @if (showTripModal()) {
        <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 20px; animation: fadeIn 0.2s ease-in-out;" (click)="closeTripModal()">
          <div style="background: white; border-radius: 24px; padding: 24px; max-width: 400px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.2); animation: slideUp 0.3s ease-out;" (click)="$event.stopPropagation()">
            <h2 style="font-size: 20px; font-weight: 700; color: #1F2937; margin-bottom: 8px;">Nuevo viaje</h2>
            <p style="font-size: 14px; color: #6B7280; margin-bottom: 20px;">¿Dónde habéis estado?</p>
            
            <!-- Nombre del viaje -->
            <div style="margin-bottom: 20px;">
              <label style="display: block; font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 8px;">Nombre del viaje</label>
              <input 
                #tripNameInput
                type="text" 
                [(ngModel)]="newTripName"
                placeholder="Ej: París 2024, Tokyo, Roma..."
                style="width: 100%; padding: 12px 16px; border: 2px solid #E5E7EB; border-radius: 12px; font-size: 16px; outline: none; transition: all 0.2s;"
                (keyup.enter)="confirmAddTrip()" />
            </div>
            
            <!-- Selector de bandera con scroll horizontal -->
            <div style="margin-bottom: 20px;">
              <label style="display: block; font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 8px;">Elige un país</label>
              <div style="overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; padding-bottom: 8px;">
                <div style="display: flex; gap: 8px; width: max-content;">
                  @for (emoji of availableEmojis; track emoji) {
                    <button
                      (click)="selectEmoji(emoji)"
                      [ngStyle]="newTripEmoji === emoji
                        ? {'min-width': '56px', 'width': '56px', 'height': '56px', 'font-size': '32px', 'border': '3px solid #FF6B6B', 'background': 'linear-gradient(135deg, #FFF5F5 0%, #FFE5E5 100%)', 'border-radius': '14px', 'display': 'flex', 'align-items': 'center', 'justify-content': 'center', 'cursor': 'pointer', 'transition': 'all 0.2s', 'transform': 'scale(1.05)', 'flex-shrink': '0'}
                        : {'min-width': '56px', 'width': '56px', 'height': '56px', 'font-size': '32px', 'border': '2px solid #E5E7EB', 'background': 'white', 'border-radius': '14px', 'display': 'flex', 'align-items': 'center', 'justify-content': 'center', 'cursor': 'pointer', 'transition': 'all 0.2s', 'flex-shrink': '0'}">
                      {{emoji}}
                    </button>
                  }
                </div>
              </div>
            </div>
            
            <div style="display: flex; gap: 12px; margin-top: 24px;">
              <button 
                (click)="closeTripModal()"
                style="flex: 1; padding: 12px; border: 2px solid #E5E7EB; background: white; color: #6B7280; border-radius: 12px; font-weight: 600; font-size: 15px; cursor: pointer; transition: all 0.2s;">
                Cancelar
              </button>
              <button 
                (click)="confirmAddTrip()"
                [disabled]="!newTripName.trim()"
                [style.opacity]="newTripName.trim() ? '1' : '0.5'"
                [style.cursor]="newTripName.trim() ? 'pointer' : 'not-allowed'"
                style="flex: 1; padding: 12px; border: none; background: linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%); color: white; border-radius: 12px; font-weight: 600; font-size: 15px; transition: all 0.2s; box-shadow: 0 4px 12px rgba(255,107,107,0.3);">
                Crear {{newTripEmoji}}
              </button>
            </div>
          </div>
        </div>
      }
      
      <!-- Modal para confirmar eliminación de viaje -->
      @if (showDeleteModal()) {
        <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 20px; animation: fadeIn 0.2s ease-in-out;" (click)="closeDeleteModal()">
          <div style="background: white; border-radius: 24px; padding: 28px; max-width: 380px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.2); animation: slideUp 0.3s ease-out;" (click)="$event.stopPropagation()">
            <!-- Icono de advertencia -->
            <div style="width: 64px; height: 64px; margin: 0 auto 20px; background: linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
              <ion-icon name="trash-outline" style="font-size: 32px; color: #DC2626;"></ion-icon>
            </div>
            
            <h2 style="font-size: 20px; font-weight: 700; color: #1F2937; margin-bottom: 8px; text-align: center;">¿Eliminar viaje?</h2>
            <p style="font-size: 15px; color: #6B7280; margin-bottom: 8px; text-align: center; line-height: 1.5;">
              Estás a punto de eliminar <strong style="color: #1F2937;">"{{tripToDelete?.name}}"</strong>
            </p>
            <p style="font-size: 13px; color: #9CA3AF; margin-bottom: 24px; text-align: center; line-height: 1.4;">
              Esto eliminará todas las fotos y ubicaciones asociadas. Esta acción no se puede deshacer.
            </p>
            
            <div style="display: flex; gap: 12px;">
              <button 
                (click)="closeDeleteModal()"
                style="flex: 1; padding: 13px; border: 2px solid #E5E7EB; background: white; color: #6B7280; border-radius: 14px; font-weight: 600; font-size: 15px; cursor: pointer; transition: all 0.2s;">
                Cancelar
              </button>
              <button 
                (click)="confirmDelete()"
                style="flex: 1; padding: 13px; border: none; background: linear-gradient(135deg, #DC2626 0%, #B91C1C 100%); color: white; border-radius: 14px; font-weight: 600; font-size: 15px; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      }
      
      <!-- Modal para confirmar eliminación de pin -->
      @if (showDeletePinModal()) {
        <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 20px; animation: fadeIn 0.2s ease-in-out;" (click)="closeDeletePinModal()">
          <div style="background: white; border-radius: 24px; padding: 28px; max-width: 360px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.2); animation: slideUp 0.3s ease-out;" (click)="$event.stopPropagation()">
            <!-- Icono de advertencia -->
            <div style="width: 64px; height: 64px; margin: 0 auto 20px; background: linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
              <span style="font-size: 32px;">📍</span>
            </div>
            
            <h2 style="font-size: 20px; font-weight: 700; color: #1F2937; margin-bottom: 8px; text-align: center;">¿Eliminar ubicación?</h2>
            <p style="font-size: 15px; color: #6B7280; margin-bottom: 20px; text-align: center; line-height: 1.5;">
              Se eliminará <strong style="color: #1F2937;">"{{pinToDelete?.name}}"</strong> del mapa
            </p>
            
            <div style="display: flex; gap: 12px;">
              <button 
                (click)="closeDeletePinModal()"
                style="flex: 1; padding: 13px; border: 2px solid #E5E7EB; background: white; color: #6B7280; border-radius: 14px; font-weight: 600; font-size: 15px; cursor: pointer; transition: all 0.2s;">
                Cancelar
              </button>
              <button 
                (click)="confirmDeletePin()"
                style="flex: 1; padding: 13px; border: none; background: linear-gradient(135deg, #DC2626 0%, #B91C1C 100%); color: white; border-radius: 14px; font-weight: 600; font-size: 15px; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      }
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
    
    #map {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
    }
    
    /* Fix crítico para Leaflet */
    .leaflet-container {
      position: relative;
      width: 100%;
      height: 100%;
      z-index: 1;
    }
    
    .leaflet-pane,
    .leaflet-tile,
    .leaflet-marker-icon,
    .leaflet-marker-shadow,
    .leaflet-tile-container,
    .leaflet-pane > svg,
    .leaflet-pane > canvas,
    .leaflet-zoom-box,
    .leaflet-image-layer,
    .leaflet-layer {
      position: absolute;
      left: 0;
      top: 0;
    }
    
    .leaflet-tile-pane {
      z-index: 2;
    }
    
    .leaflet-overlay-pane {
      z-index: 4;
    }
    
    .leaflet-shadow-pane {
      z-index: 5;
    }
    
    .leaflet-marker-pane {
      z-index: 6;
    }
    
    .leaflet-tooltip-pane {
      z-index: 7;
    }
    
    .leaflet-popup-pane {
      z-index: 8;
    }
    
    /* Animaciones */
    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.8;
      }
    }
    
    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
    
    @keyframes slideUp {
      from {
        transform: translateY(20px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
  `]
})
export class RecuerdosPage implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: false }) mapContainer!: ElementRef;
  @ViewChild('tripNameInput', { static: false }) tripNameInput!: ElementRef;

  readonly tripService = inject(TripService);
  readonly mapPinService = inject(MapPinService);

  private map!: L.Map;
  private markers: Map<string, L.Marker> = new Map();
  private pendingPinLocation: { lat: number; lng: number } | null = null;
  
  addingPinMode = signal(false);
  showPinModal = signal(false);
  selectedTripId = '';
  
  // Modal para crear viaje
  showTripModal = signal(false);
  newTripName = '';
  newTripEmoji = '🇪🇸';
  
  // Modal para confirmar eliminación
  showDeleteModal = signal(false);
  tripToDelete: { id: string; name: string } | null = null;
  
  // Modal para confirmar eliminación de pin
  showDeletePinModal = signal(false);
  pinToDelete: { id: string; name: string } | null = null;
  
  get hasTrips(): boolean {
    return (this.tripService.trips() as any[]).length > 0;
  }
  
  readonly availableEmojis = ['🇪🇸', '🇫🇷', '🇮🇹', '🇩🇪', '🇬🇧', '🇵🇹', '🇬🇷', '🇳🇱', '🇨🇭', '🇦🇹', '🇧🇪', '🇸🇪', '🇳🇴', '🇩🇰', '🇫🇮', '🇮🇪', '🇵🇱', '🇨🇿', '🇭🇷', '🇭🇺', '🇷🇴', '🇧🇬', '🇷🇸', '🇸🇮', '🇸🇰', '🇪🇪', '🇱🇻', '🇱🇹', '🇮🇸', '🇲🇹', '🇨🇾', '🇱🇺', '🇲🇨', '🇦🇩', '🇸🇲', '🇻🇦', '🇯🇵', '🇰🇷', '🇨🇳', '🇹🇭', '🇻🇳', '🇮🇩', '🇵🇭', '🇲🇾', '🇸🇬', '🇮🇳', '🇦🇪', '🇸🇦', '🇮🇱', '🇹🇷', '🇪🇬', '🇲🇦', '🇹🇳', '🇿🇦', '🇰🇪', '🇺🇸', '🇨🇦', '🇲🇽', '🇧🇷', '🇦🇷', '🇨🇱', '🇨🇴', '🇵🇪', '🇦🇺', '🇳🇿'];
  readonly availableGradients = [
    'from-pink-200 to-purple-200',
    'from-green-200 to-teal-200',
    'from-indigo-200 to-blue-200',
    'from-red-200 to-orange-200',
    'from-yellow-200 to-orange-200',
    'from-cyan-200 to-blue-200'
  ];

  constructor() {
    addIcons({ add, ellipsisVertical, close, image, trashOutline });
    
    // Effect para observar cambios en pins y actualizar el mapa
    effect(() => {
      const pins = this.mapPinService.pins() as MapPin[];
      
      if (this.map) {
        // Limpiar marcadores que ya no existen en la lista
        const currentPinIds = new Set(pins.map(p => p.id).filter(Boolean));
        for (const [markerId, marker] of this.markers) {
          if (!currentPinIds.has(markerId)) {
            this.map.removeLayer(marker);
            this.markers.delete(markerId);
          }
        }
        
        // Agregar nuevos marcadores
        pins.forEach(pin => {
          if (pin.id && !this.markers.has(pin.id)) {
            this.addMarkerToMap(pin);
          }
        });
      }
    });
  }

  ngAfterViewInit() {
    // Usar setTimeout para asegurar que el contenedor tenga tamaño
    setTimeout(() => {
      this.initMap();
    }, 100);
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }

  initMap() {
    // Verificar que el contenedor existe y tiene tamaño
    if (!this.mapContainer?.nativeElement) {
      console.error('Map container not found');
      return;
    }

    this.map = L.map(this.mapContainer.nativeElement, {
      center: [48.8566, 2.3522], // París
      zoom: 4,
      zoomControl: true,
      attributionControl: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      minZoom: 2
    }).addTo(this.map);

    // Forzar que Leaflet recalcule el tamaño del mapa
    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 200);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      if (this.addingPinMode()) {
        this.addPinAtLocation(e.latlng.lat, e.latlng.lng);
      }
    });

    // Cargar chinchetas iniciales (el effect se encargará de las nuevas)
    const pins = this.mapPinService.pins() as MapPin[];
    pins.forEach(pin => {
      if (pin.id) {
        this.addMarkerToMap(pin);
      }
    });
  }

  toggleAddPinMode() {
    this.addingPinMode.update(mode => !mode);
    if (this.addingPinMode()) {
      this.map.getContainer().style.cursor = 'crosshair';
    } else {
      this.map.getContainer().style.cursor = '';
    }
  }

  async addPinAtLocation(lat: number, lng: number) {
    this.pendingPinLocation = { lat, lng };
    this.showPinModal.set(true);
  }
  
  selectTrip(tripId: string) {
    this.selectedTripId = tripId;
  }
  
  closePinModal() {
    this.showPinModal.set(false);
    this.selectedTripId = '';
    this.pendingPinLocation = null;
  }
  
  async confirmAddPin() {
    if (!this.selectedTripId || !this.pendingPinLocation) return;
    
    await this.mapPinService.addPin({
      tripId: this.selectedTripId,
      lat: this.pendingPinLocation.lat,
      lng: this.pendingPinLocation.lng
    });
    
    // El effect se encargará de agregar el marcador automáticamente
    
    this.closePinModal();
    this.addingPinMode.set(false);
    this.map.getContainer().style.cursor = '';
  }

  addMarkerToMap(pin: MapPin) {
    if (!pin.id) return;

    // Buscar el viaje correspondiente para obtener el emoji
    const allTrips = this.tripService.trips() as Trip[];
    const trip = allTrips.find((t: Trip) => t.id === pin.tripId);
    
    if (!trip) return; // No renderizar si el viaje no existe

    // Crear icono personalizado con el emoji del viaje
    const customIcon = L.divIcon({
      html: `<div style="font-size: 32px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); transform: translateY(-8px);">${trip.emoji}</div>`,
      className: 'custom-pin',
      iconSize: [32, 32],
      iconAnchor: [16, 32]
    });

    const marker = L.marker([pin.lat, pin.lng], { icon: customIcon })
      .addTo(this.map);
    
    // Crear popup con botón de eliminar
    const popupContent = `
      <div style="text-align: center; min-width: 160px;">
        <div style="font-size: 28px; margin-bottom: 8px;">${trip.emoji}</div>
        <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px; color: #1F2937;">
          ${trip.name}
        </div>
        ${trip.photoUrls && trip.photoUrls.length > 0 
          ? `<div style="font-size: 12px; color: #6B7280; margin-bottom: 12px;">${trip.photoUrls.length} foto${trip.photoUrls.length !== 1 ? 's' : ''}</div>`
          : '<div style="font-size: 12px; color: #9CA3AF; margin-bottom: 12px;">Sin fotos</div>'
        }
        <button 
          id="delete-pin-${pin.id}" 
          style="
            width: 100%;
            padding: 8px 16px;
            background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
            color: white;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 13px;
            cursor: pointer;
            transition: all 0.2s;
            box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
          ">
          🗑️ Eliminar ubicación
        </button>
      </div>
    `;
    
    marker.bindPopup(popupContent);
    
    // Agregar event listener después de que el popup se abra
    marker.on('popupopen', () => {
      const deleteBtn = document.getElementById(`delete-pin-${pin.id}`);
      if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
          this.deletePinConfirm(pin.id!, trip.name);
        });
      }
    });

    this.markers.set(pin.id, marker);
  }

  async deletePinConfirm(pinId: string, pinName: string) {
    this.pinToDelete = { id: pinId, name: pinName };
    this.showDeletePinModal.set(true);
  }
  
  closeDeletePinModal() {
    this.showDeletePinModal.set(false);
    this.pinToDelete = null;
  }
  
  async confirmDeletePin() {
    if (!this.pinToDelete) return;
    
    await this.deletePin(this.pinToDelete.id);
    this.closeDeletePinModal();
  }

  async deletePin(pinId: string) {
    // El effect se encargará de quitar el marcador del mapa automáticamente
    await this.mapPinService.deletePin(pinId);
  }

  addPhotos(event: Event, tripId: string) {
    event.stopPropagation();
    
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = (e: Event) => this.onPhotosSelected(e, tripId);
    input.click();
  }

  async onPhotosSelected(event: Event, tripId: string) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const files = Array.from(input.files);
      await this.tripService.uploadMultiplePhotos(tripId, files);
    }
  }

  openTrip(tripId: string) {
    const allTrips = this.tripService.trips() as Trip[];
    const trip = allTrips.find((t: Trip) => t.id === tripId);
    if (trip && trip.photoUrls && trip.photoUrls.length > 0) {
      alert('Ver ' + trip.photoUrls.length + ' fotos de ' + trip.name);
    } else if (trip) {
      alert(trip.name + ': Aún no hay fotos. Haz click en el botón + Fotos para añadir.');
    }
  }

  openTripModal() {
    this.showTripModal.set(true);
    this.newTripName = '';
    this.newTripEmoji = '🇪🇸';
    
    // Focus el input después de que el modal se renderice
    setTimeout(() => {
      if (this.tripNameInput?.nativeElement) {
        this.tripNameInput.nativeElement.focus();
      }
    }, 100);
  }
  
  closeTripModal() {
    this.showTripModal.set(false);
    this.newTripName = '';
    this.newTripEmoji = '🇪🇸';
  }
  
  selectEmoji(emoji: string) {
    this.newTripEmoji = emoji;
  }
  
  async confirmAddTrip() {
    if (!this.newTripName.trim()) return;
    
    await this.tripService.addTrip({
      name: this.newTripName.trim(),
      emoji: this.newTripEmoji,
      gradient: this.availableGradients[Math.floor(Math.random() * this.availableGradients.length)]
    });
    
    this.closeTripModal();
  }

  confirmDeleteTrip(event: Event, tripId: string, tripName: string) {
    event.stopPropagation();
    
    this.tripToDelete = { id: tripId, name: tripName };
    this.showDeleteModal.set(true);
  }
  
  closeDeleteModal() {
    this.showDeleteModal.set(false);
    this.tripToDelete = null;
  }
  
  async confirmDelete() {
    if (!this.tripToDelete) return;
    
    await this.deleteTrip(this.tripToDelete.id);
    this.closeDeleteModal();
  }
  
  async deleteTrip(tripId: string) {
    // Primero eliminar todos los pins asociados
    const allPins = this.mapPinService.pins() as MapPin[];
    const pinsToDelete = allPins.filter((p: MapPin) => p.tripId === tripId);
    
    for (const pin of pinsToDelete) {
      if (pin.id) {
        await this.mapPinService.deletePin(pin.id);
      }
    }
    
    // Luego eliminar el viaje
    await this.tripService.deleteTrip(tripId);
  }

  async addNewTrip() {
    this.openTripModal();
  }
}
