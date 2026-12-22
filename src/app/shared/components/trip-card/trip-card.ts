import { Component, input, output } from '@angular/core';
import { IonCard, IonCardContent } from '@ionic/angular';
import { Trip } from '@app/core/models';
import { DateUtilsService } from '@app/core/services/date-utils.service';

@Component({
  selector: 'app-trip-card',
  imports: [IonCard, IonCardContent],
  template: `
    <ion-card class="rounded-2xl shadow-lg overflow-hidden cursor-pointer" (click)="tripSelected.emit(trip().id)">
      <img [src]="trip().primaryPhotoUrl || '/assets/placeholder-trip.jpg'" class="w-full h-48 object-cover" alt="Trip photo" />
      <ion-card-content class="p-4">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-lg font-semibold">{{trip().title}}</h3>
          <span class="text-sm text-gray-500">📷 {{trip().photoCount}}</span>
        </div>
        <p class="text-sm text-gray-600 mb-2">{{trip().description}}</p>
        <p class="text-xs text-gray-500">
          {{dateUtils.formatDateRange(trip().startDate, trip().endDate)}}
        </p>
      </ion-card-content>
    </ion-card>
  `
})
export class TripCardComponent {
  trip = input.required<Trip>();
  tripSelected = output<string>();
  constructor(public dateUtils: DateUtilsService) {}
}
