import { Component, signal, AfterViewInit, OnDestroy, ElementRef, ViewChild, inject } from '@angular/core';
import { NgStyle } from '@angular/common';
import { 
  IonContent,
  IonCard,
  IonCardContent,
  IonFab,
  IonFabButton,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, ellipsisVertical, close, image } from 'ionicons/icons';
import * as L from 'leaflet';
import { TripService, Trip } from '../../core/services/trip.service';
import { MapPinService, MapPin } from '../../core/services/map-pin.service';

@Component({
  selector: 'app-recuerdos',
  standalone: true,
  imports: [
    NgStyle,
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
              ? {'position': 'absolute', 'top': '12px', 'right': '12px', 'width': '40px', 'height': '40px', 'border-radius': '50%', 'background': '#FF6B6B', 'display': 'flex', 'align-items': 'center', 'justify-content': 'center', 'box-shadow': '0 4px 6px rgba(0,0,0,0.1)', 'z-index': '1000', 'transition': 'all 0.2s', 'border': 'none', 'cursor': 'pointer'}
              : {'position': 'absolute', 'top': '12px', 'right': '12px', 'width': '40px', 'height': '40px', 'border-radius': '50%', 'background': 'rgba(255,255,255,0.9)', 'display': 'flex', 'align-items': 'center', 'justify-content': 'center', 'box-shadow': '0 4px 6px rgba(0,0,0,0.1)', 'z-index': '1000', 'transition': 'all 0.2s', 'border': 'none', 'cursor': 'pointer'}">
            @if (addingPinMode()) {
              <ion-icon name="close" style="color: white; font-size: 20px;"></ion-icon>
            } @else {
              <ion-icon name="ellipsis-vertical" style="color: #374151; font-size: 20px;"></ion-icon>
            }
          </button>

          <!-- Mensaje de instrucción -->
          @if (addingPinMode()) {
            <div style="position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%); background: #FF6B6B; color: white; font-size: 14px; padding: 8px 16px; border-radius: 9999px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); z-index: 1000; pointer-events: none; font-weight: 500;">
              Haz click en el mapa para añadir una chincheta
            </div>
          }
        </ion-card>

        <!-- Grid de viajes - diseño similar a la referencia -->
        <div class="grid grid-cols-2 gap-4 mb-20">
          @for (trip of tripService.trips(); track trip.id) {
            <ion-card class="rounded-3xl shadow-lg m-0 overflow-hidden" (click)="openTrip(trip.id!)">
              <!-- Imagen o gradiente de fondo -->
              <div class="relative">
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
                <div class="text-xs text-gray-500 mb-2">
                  @if (!trip.photoUrls || trip.photoUrls.length === 0) {
                    Sin fotos todavía
                  } @else {
                    {{trip.photoUrls.length}} foto{{trip.photoUrls.length !== 1 ? 's' : ''}}
                  }
                </div>
                
                <!-- Descripción si existe -->
                @if (trip.description) {
                  <div class="text-xs text-gray-600">{{trip.description}}</div>
                }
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
  `]
})
export class RecuerdosPage implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: false }) mapContainer!: ElementRef;

  readonly tripService = inject(TripService);
  readonly mapPinService = inject(MapPinService);

  private map!: L.Map;
  private markers: Map<string, L.Marker> = new Map();
  
  addingPinMode = signal(false);

  constructor() {
    addIcons({ add, ellipsisVertical, close, image });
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

    const pins = this.mapPinService.pins() as MapPin[];
    pins.forEach(pin => this.addMarkerToMap(pin));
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
    const name = prompt('¿Qué ciudad o país es?');
    if (name) {
      await this.mapPinService.addPin({ name, lat, lng });
      this.addingPinMode.set(false);
      this.map.getContainer().style.cursor = '';
    }
  }

  addMarkerToMap(pin: MapPin) {
    if (!pin.id) return;

    const customIcon = L.divIcon({
      html: '<div style="font-size: 24px;">📍</div>',
      className: 'custom-pin',
      iconSize: [24, 24],
      iconAnchor: [12, 24]
    });

    const marker = L.marker([pin.lat, pin.lng], { icon: customIcon })
      .addTo(this.map)
      .bindPopup('<b>' + pin.name + '</b>');

    this.markers.set(pin.id, marker);
  }

  async deletePin(pinId: string) {
    const marker = this.markers.get(pinId);
    if (marker) {
      this.map.removeLayer(marker);
      this.markers.delete(pinId);
    }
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
      alert(trip.name + ': Aún no hay fotos. Haz click en el botón + para añadir.');
    }
  }

  async addNewTrip() {
    const name = prompt('Nombre del viaje:');
    if (name) {
      const emojis = ['✈️', '🏖️', '🏔️', '🏝️', '🌍', '🚗', '🎒', '🗺️'];
      const gradients = [
        'from-pink-200 to-purple-200',
        'from-green-200 to-teal-200',
        'from-indigo-200 to-blue-200',
        'from-red-200 to-orange-200'
      ];
      
      await this.tripService.addTrip({
        name,
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
        gradient: gradients[Math.floor(Math.random() * gradients.length)]
      });
    }
  }
}
