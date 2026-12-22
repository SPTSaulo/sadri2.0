import { Injectable, inject, signal, computed } from '@angular/core';
import { 
  Firestore, 
  collection, 
  collectionData, 
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  orderBy
} from '@angular/fire/firestore';
import { toSignal } from '@angular/core/rxjs-interop';
import { environment } from '@environments/environment';

export type ExpenseCategory = 'comida' | 'transporte' | 'ocio' | 'hogar' | 'otro';

export interface Expense {
  id?: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: string;
  isSettlement?: boolean;
  coupleId: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Balance {
  owedBy: string | null;
  owedTo: string | null;
  amount: number;
  isBalanced: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {
  private firestore = inject(Firestore);
  private collectionRef = collection(this.firestore, 'expenses');

  readonly loading = signal(false);

  private expensesQuery = query(
    this.collectionRef,
    where('coupleId', '==', environment.coupleId),
    orderBy('createdAt', 'desc')
  );

  readonly expenses = toSignal(
    collectionData(this.expensesQuery, { idField: 'id' }),
    { initialValue: [] }
  ) as any;

  readonly balance = computed(() => this.calculateBalance(this.expenses() as Expense[]));

  async addExpense(expense: Omit<Expense, 'id' | 'coupleId' | 'createdAt' | 'updatedAt'>): Promise<void> {
    this.loading.set(true);
    try {
      await addDoc(this.collectionRef, {
        ...expense,
        coupleId: environment.coupleId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } finally {
      this.loading.set(false);
    }
  }

  async updateExpense(expenseId: string, updates: Partial<Expense>): Promise<void> {
    const expenseRef = doc(this.firestore, 'expenses', expenseId);
    await updateDoc(expenseRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  }

  async deleteExpense(expenseId: string): Promise<void> {
    const expenseRef = doc(this.firestore, 'expenses', expenseId);
    await deleteDoc(expenseRef);
  }

  async settleDebts(settledBy: string): Promise<void> {
    const currentBalance = this.balance();
    if (currentBalance.isBalanced || !currentBalance.owedBy || !currentBalance.owedTo) {
      return;
    }
    await this.addExpense({
      amount: currentBalance.amount,
      category: 'otro',
      description: 'Saldar deudas',
      paidBy: currentBalance.owedBy,
      isSettlement: true
    });
  }

  private calculateBalance(expenses: Expense[]): Balance {
    if (expenses.length === 0) {
      return { owedBy: null, owedTo: null, amount: 0, isBalanced: true };
    }

    const totals = new Map<string, number>();
    expenses.forEach(expense => {
      if (expense.paidBy) {
        const current = totals.get(expense.paidBy) || 0;
        totals.set(expense.paidBy, current + expense.amount);
      }
    });

    const entries = Array.from(totals.entries());
    if (entries.length === 0) {
      return { owedBy: null, owedTo: null, amount: 0, isBalanced: true };
    }

    if (entries.length === 1) {
      const [paidBy, total] = entries[0];
      return { owedBy: 'partner', owedTo: paidBy, amount: total / 2, isBalanced: false };
    }

    const [person1, total1] = entries[0];
    const [person2, total2] = entries[1];
    const difference = Math.abs(total1 - total2) / 2;

    if (difference < 0.01) {
      return { owedBy: null, owedTo: null, amount: 0, isBalanced: true };
    }

    return {
      owedBy: total1 > total2 ? person2 : person1,
      owedTo: total1 > total2 ? person1 : person2,
      amount: difference,
      isBalanced: false
    };
  }
}
