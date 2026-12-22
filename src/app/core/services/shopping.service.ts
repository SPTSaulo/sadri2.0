import { Injectable, inject, signal } from '@angular/core';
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

export interface ShoppingItem {
  id?: string;
  text: string;
  completed: boolean;
  coupleId: string;
  createdAt?: any;
  updatedAt?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ShoppingService {
  private firestore = inject(Firestore);
  private collectionRef = collection(this.firestore, 'shopping_items');

  readonly loading = signal(false);

  private itemsQuery = query(
    this.collectionRef,
    where('coupleId', '==', environment.coupleId),
    orderBy('createdAt', 'desc')
  );

  readonly items = toSignal(
    collectionData(this.itemsQuery, { idField: 'id' }),
    { initialValue: [] }
  ) as any;

  async addItem(text: string): Promise<void> {
    this.loading.set(true);
    try {
      await addDoc(this.collectionRef, {
        text,
        completed: false,
        coupleId: environment.coupleId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } finally {
      this.loading.set(false);
    }
  }

  async toggleComplete(itemId: string): Promise<void> {
    const itemRef = doc(this.firestore, 'shopping_items', itemId);
    const currentItems = this.items() as ShoppingItem[];
    const item = currentItems.find((i: ShoppingItem) => i.id === itemId);
    
    if (item) {
      await updateDoc(itemRef, {
        completed: !item.completed,
        updatedAt: serverTimestamp()
      });
    }
  }

  async updateItem(itemId: string, text: string): Promise<void> {
    const itemRef = doc(this.firestore, 'shopping_items', itemId);
    await updateDoc(itemRef, {
      text,
      updatedAt: serverTimestamp()
    });
  }

  async deleteItem(itemId: string): Promise<void> {
    const itemRef = doc(this.firestore, 'shopping_items', itemId);
    await deleteDoc(itemRef);
  }
}
