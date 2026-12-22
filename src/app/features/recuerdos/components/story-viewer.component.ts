import { Component, Input, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { close, ellipsisVertical, chevronBack, chevronForward } from 'ionicons/icons';
import { Trip } from '../../../core/services/trip.service';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-story-viewer',
  standalone: true,
  imports: [CommonModule, IonIcon, IonSpinner],
  template: `
    <div class="story-viewer" (click)="handleTap($event)">
      <!-- Close Button -->
      <button 
        class="close-button" 
        (click)="close(); $event.stopPropagation()">
        <ion-icon name="close"></ion-icon>
      </button>

      <!-- Add Photos Button -->
      <button 
        class="add-photos-button" 
        (click)="addPhotos(); $event.stopPropagation()">
        <ion-icon name="add"></ion-icon>
      </button>

      <!-- Progress Indicators -->
      <div class="progress-indicators">
        @for (photo of trip.photoUrls; track $index) {
          <div 
            class="progress-indicator"
            [class.active]="$index === currentIndex()"
            [class.completed]="$index < currentIndex()">
            <div 
              class="progress-bar" 
              [style.width.%]="$index === currentIndex() ? progress() : ($index < currentIndex() ? 100 : 0)">
            </div>
          </div>
        }
      </div>

      <!-- Photo Counter -->
      <div class="photo-counter">
        {{ currentIndex() + 1 }} / {{ trip.photoUrls.length }}
      </div>

      <!-- Current Photo -->
      <div class="photo-container">
        @if (trip.photoUrls && trip.photoUrls.length > 0) {
          <img 
            [src]="trip.photoUrls[currentIndex()]" 
            class="fullscreen-photo"
            alt="Foto {{ currentIndex() + 1 }}">
        } @else {
          <div class="empty-state">
            <ion-icon name="images-outline" class="empty-icon"></ion-icon>
            <p>No hay fotos en este viaje</p>
          </div>
        }
      </div>

      <!-- Trip Info -->
      <div class="trip-info" (click)="$event.stopPropagation()">
        <h2>{{ trip.name }}</h2>
        @if (trip.description) {
          <p>{{ trip.description }}</p>
        }
      </div>
    </div>
  `,
  styles: [`
    .story-viewer {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: #000;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      user-select: none;
    }

    .close-button {
      position: absolute;
      top: 16px;
      right: 16px;
      z-index: 10001;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(10px);
      border: none;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
    }

    .close-button:active {
      transform: scale(0.95);
    }

    .close-button ion-icon {
      font-size: 28px;
    }

    .add-photos-button {
      position: absolute;
      top: 16px;
      left: 16px;
      z-index: 10001;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(255, 107, 107, 0.9);
      backdrop-filter: blur(10px);
      border: none;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
      box-shadow: 0 4px 12px rgba(255,107,107,0.4);
    }

    .add-photos-button:active {
      transform: scale(0.95);
    }

    .add-photos-button ion-icon {
      font-size: 28px;
    }

    .progress-indicators {
      position: absolute;
      top: 16px;
      left: 70px;
      right: 70px;
      display: flex;
      gap: 4px;
      z-index: 10000;
    }

    .progress-indicator {
      flex: 1;
      height: 3px;
      background-color: rgba(255, 255, 255, 0.3);
      border-radius: 2px;
      overflow: hidden;
      position: relative;
    }

    .progress-indicator.completed {
      background-color: white;
    }

    .progress-indicator.active {
      background-color: rgba(255, 255, 255, 0.5);
    }

    .progress-bar {
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      background-color: white;
      transition: width 0.1s linear;
      border-radius: 2px;
    }

    .photo-counter {
      position: absolute;
      top: 32px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 10000;
      color: white;
      font-size: 13px;
      font-weight: 600;
      background-color: rgba(0, 0, 0, 0.5);
      padding: 6px 12px;
      border-radius: 12px;
      backdrop-filter: blur(10px);
    }

    .photo-container {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }

    .fullscreen-photo {
      width: 100%;
      height: 100%;
      object-fit: contain;
      animation: fadeIn 0.3s ease-in-out;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: scale(0.95);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: rgba(255, 255, 255, 0.6);
      text-align: center;
      padding: 20px;
    }

    .empty-icon {
      font-size: 80px;
      margin-bottom: 16px;
      opacity: 0.5;
    }

    .empty-state p {
      font-size: 16px;
      margin: 0;
    }

    .trip-info {
      position: absolute;
      bottom: 24px;
      left: 20px;
      right: 20px;
      z-index: 10000;
      color: white;
      background: linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%);
      padding: 24px 16px 16px;
      border-radius: 16px;
    }

    .trip-info h2 {
      font-size: 24px;
      font-weight: 700;
      margin: 0 0 8px 0;
      text-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }

    .trip-info p {
      font-size: 14px;
      margin: 0;
      opacity: 0.9;
      line-height: 1.4;
      text-shadow: 0 1px 4px rgba(0,0,0,0.3);
    }
  `]
})
export class StoryViewerComponent implements OnInit, OnDestroy {
  @Input() trip!: Trip;
  @Input() onClose!: () => void;
  @Input() onPhotosAdded!: () => void;
  @Input() tripService!: any;

  currentIndex = signal(0);
  progress = signal(0);

  private autoAdvanceTimer: Subscription | null = null;
  private progressTimer: Subscription | null = null;
  private readonly AUTO_ADVANCE_DURATION = 5000; // 5 seconds
  private readonly PROGRESS_UPDATE_INTERVAL = 50; // Update every 50ms

  constructor() {
    addIcons({ close, ellipsisVertical, chevronBack, chevronForward });
  }

  ngOnInit() {
    if (this.trip && this.trip.photoUrls && this.trip.photoUrls.length > 0) {
      this.startAutoAdvance();
    }
  }

  ngOnDestroy() {
    this.stopAutoAdvance();
  }

  private startAutoAdvance(): void {
    this.stopAutoAdvance();
    this.progress.set(0);

    let elapsed = 0;
    this.progressTimer = interval(this.PROGRESS_UPDATE_INTERVAL).subscribe(() => {
      elapsed += this.PROGRESS_UPDATE_INTERVAL;
      this.progress.set((elapsed / this.AUTO_ADVANCE_DURATION) * 100);

      if (this.progress() >= 100) {
        this.progress.set(100);
      }
    });

    this.autoAdvanceTimer = interval(this.AUTO_ADVANCE_DURATION).subscribe(() => {
      this.nextPhoto();
    });
  }

  private stopAutoAdvance(): void {
    if (this.autoAdvanceTimer) {
      this.autoAdvanceTimer.unsubscribe();
      this.autoAdvanceTimer = null;
    }
    if (this.progressTimer) {
      this.progressTimer.unsubscribe();
      this.progressTimer = null;
    }
  }

  private resetAutoAdvance(): void {
    this.startAutoAdvance();
  }

  handleTap(event: MouseEvent | TouchEvent): void {
    this.stopAutoAdvance();

    const clientX = event instanceof MouseEvent 
      ? event.clientX 
      : event.touches[0].clientX;
    
    const screenWidth = window.innerWidth;
    const tapPosition = clientX / screenWidth;

    if (tapPosition < 0.5) {
      this.previousPhoto();
    } else {
      this.nextPhoto();
    }

    this.resetAutoAdvance();
  }

  nextPhoto(): void {
    if (this.currentIndex() < this.trip.photoUrls.length - 1) {
      this.currentIndex.update(i => i + 1);
      this.resetAutoAdvance();
    } else {
      this.close();
    }
  }

  previousPhoto(): void {
    if (this.currentIndex() > 0) {
      this.currentIndex.update(i => i - 1);
      this.resetAutoAdvance();
    }
  }

  close(): void {
    this.stopAutoAdvance();
    if (this.onClose) {
      this.onClose();
    }
  }

  async addPhotos(): Promise<void> {
    this.stopAutoAdvance();
    
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = async (e: Event) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files.length > 0 && this.trip.id) {
        const fileArray = Array.from(files);
        await this.tripService.uploadMultiplePhotos(this.trip.id, fileArray);
        
        // Notificar que se añadieron fotos
        if (this.onPhotosAdded) {
          this.onPhotosAdded();
        }
        
        // Cerrar y volver a abrir para refrescar
        this.close();
      } else {
        // Si canceló, reanudar
        this.startAutoAdvance();
      }
    };
    input.click();
  }
}
