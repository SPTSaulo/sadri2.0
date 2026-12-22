import type { Timestamp } from '@angular/fire/firestore';
import type { DateCategory, DateContext } from './types';

/**
 * Date idea model for leisure activity suggestions
 */
export interface DateIdea {
  id: string;
  coupleId: string;
  category: DateCategory;
  context: DateContext;
  title: string;
  description?: string;
  icon: string;              // emoji
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
