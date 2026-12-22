import type { Timestamp } from '@angular/fire/firestore';
import type { ExpenseCategory } from './types';

/**
 * Expense model for shared expense tracking
 */
export interface Expense {
  id: string;
  coupleId: string;
  amount: number;            // in euros (cents stored as decimal)
  category: ExpenseCategory;
  description: string;
  paidBy: string;            // userId of partner who paid
  isSettlement: boolean;     // true for settlement transactions
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Balance calculation result
 * Represents who owes whom and how much
 */
export interface Balance {
  owedBy: string | null;     // userId who owes money
  owedTo: string | null;     // userId who is owed money
  amount: number;            // net amount owed
  isBalanced: boolean;       // true when amount === 0
}
