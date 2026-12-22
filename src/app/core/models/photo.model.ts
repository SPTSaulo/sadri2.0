import type { Timestamp } from '@angular/fire/firestore';
import type { Location } from './types';

/**
 * Photo model for trip photos with metadata
 * Files are stored in Firebase Storage, this stores the metadata
 */
export interface Photo {
  id: string;
  coupleId: string;
  tripId: string;
  url: string;               // full-size Storage URL
  thumbnailUrl: string;      // thumbnail Storage URL
  caption?: string;
  location?: Location;
  createdAt: Timestamp;
}
