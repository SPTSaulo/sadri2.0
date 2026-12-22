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

export interface TodoItem {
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
export class TodoService {
  private firestore = inject(Firestore);
  private collectionRef = collection(this.firestore, 'todos');

  readonly loading = signal(false);

  private todosQuery = query(
    this.collectionRef,
    where('coupleId', '==', environment.coupleId),
    orderBy('createdAt', 'asc')
  );

  readonly todos = toSignal(
    collectionData(this.todosQuery, { idField: 'id' }),
    { initialValue: [] }
  ) as any;

  async addTodo(text: string): Promise<void> {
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

  async toggleComplete(todoId: string): Promise<void> {
    const todoRef = doc(this.firestore, 'todos', todoId);
    const currentTodos = this.todos() as TodoItem[];
    const todo = currentTodos.find((t: TodoItem) => t.id === todoId);
    
    if (todo) {
      await updateDoc(todoRef, {
        completed: !todo.completed,
        updatedAt: serverTimestamp()
      });
    }
  }

  async updateTodo(todoId: string, text: string): Promise<void> {
    const todoRef = doc(this.firestore, 'todos', todoId);
    await updateDoc(todoRef, {
      text,
      updatedAt: serverTimestamp()
    });
  }

  async deleteTodo(todoId: string): Promise<void> {
    const todoRef = doc(this.firestore, 'todos', todoId);
    await deleteDoc(todoRef);
  }
}
