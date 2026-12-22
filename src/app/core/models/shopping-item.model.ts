import type { Timestamp } from '@angular/fire/firestore';

/**
 * Shopping item model for shared shopping list
 */
export interface ShoppingItem {
  id: string;
  coupleId: string;
  description: string;
  completed: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
