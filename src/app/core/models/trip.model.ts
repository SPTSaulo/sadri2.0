import type { Timestamp } from '@angular/fire/firestore';
import type { Location } from './types';

/**
 * Trip model for travel memories with location
 */
export interface Trip {
  id: string;
  coupleId: string;
  title: string;
  description: string;
  location: Location;
  startDate: Timestamp;
  endDate: Timestamp;
  photoCount: number;        // denormalized for performance
  primaryPhotoUrl?: string;  // denormalized for trip cards
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
