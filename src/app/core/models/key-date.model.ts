import type { Timestamp } from '@angular/fire/firestore';

/**
 * Key date model for important dates like anniversaries
 */
export interface KeyDate {
  id: string;
  coupleId: string;
  title: string;
  date: Timestamp;
  type: 'anniversary' | 'birthday' | 'other';
  recurring: boolean;        // true for annual events
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
