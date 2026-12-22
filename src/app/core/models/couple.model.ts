import type { Timestamp } from '@angular/fire/firestore';

/**
 * Couple model representing a couple relationship
 * Stores both partner information and relationship metadata
 */
export interface Couple {
  id: string;
  partner1Id: string;
  partner2Id: string;
  partner1Name: string;
  partner2Name: string;
  photoUrl?: string;
  startDate: Timestamp;      // relationship start date for "days together"
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
