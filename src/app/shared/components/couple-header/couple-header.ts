import { Component, input } from '@angular/core';
import { Couple } from '@app/core/models';
import { DateUtilsService } from '@app/core/services/date-utils.service';

@Component({
  selector: 'app-couple-header',
  imports: [],
  template: `
    <div class="flex items-center gap-4 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl">
      @if (couple(); as c) {
        <img [src]="c.photoUrl || '/assets/default-couple.jpg'" class="w-16 h-16 rounded-full object-cover" alt="Couple photo" />
        <div class="flex-1">
          <h2 class="text-lg font-semibold">{{c.partner1Name}} & {{c.partner2Name}}</h2>
          <p class="text-sm text-gray-600">❤️ {{getDaysTogether(c.startDate)}} días juntos</p>
        </div>
      }
    </div>
  `
})
export class CoupleHeaderComponent {
  couple = input.required<Couple | null>();
  constructor(public dateUtils: DateUtilsService) {}

  getDaysTogether(startDate: any): number {
    return this.dateUtils.daysTogether(startDate);
  }
}
