import { Component, input } from '@angular/core';
import { IonCard, IonCardContent } from '@ionic/angular';
import { DateIdea } from '@app/core/models';

@Component({
  selector: 'app-date-idea-card',
  imports: [IonCard, IonCardContent],
  template: `
    <ion-card class="rounded-2xl shadow-md hover:shadow-lg transition-shadow cursor-pointer">
      <ion-card-content class="p-6 text-center">
        <div class="text-5xl mb-3">{{idea().icon}}</div>
        <h3 class="text-lg font-semibold mb-2">{{idea().title}}</h3>
        @if (idea().description) {
          <p class="text-sm text-gray-600">{{idea().description}}</p>
        }
      </ion-card-content>
    </ion-card>
  `
})
export class DateIdeaCardComponent {
  idea = input.required<DateIdea>();
}
