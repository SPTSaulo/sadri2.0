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

export interface CalendarEvent {
  id?: string;
  description: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM
  allDay: boolean;
  owner: 'mine' | 'theirs' | 'both'; // De quién es el evento
  coupleId: string;
  createdAt?: any;
  updatedAt?: any;
}

@Injectable({
  providedIn: 'root'
})
export class CalendarService {
  private firestore = inject(Firestore);
  private collectionRef = collection(this.firestore, 'calendar_events');

  readonly loading = signal(false);

  private eventsQuery = query(
    this.collectionRef,
    where('coupleId', '==', environment.coupleId),
    orderBy('date', 'asc')
  );

  readonly events = toSignal(
    collectionData(this.eventsQuery, { idField: 'id' }),
    { initialValue: [] }
  ) as any;

  async addEvent(event: Omit<CalendarEvent, 'id' | 'coupleId' | 'createdAt' | 'updatedAt'>): Promise<void> {
    this.loading.set(true);
    try {
      await addDoc(this.collectionRef, {
        ...event,
        coupleId: environment.coupleId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } finally {
      this.loading.set(false);
    }
  }

  async updateEvent(eventId: string, updates: Partial<CalendarEvent>): Promise<void> {
    const eventRef = doc(this.firestore, 'calendar_events', eventId);
    await updateDoc(eventRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  }

  async deleteEvent(eventId: string): Promise<void> {
    const eventRef = doc(this.firestore, 'calendar_events', eventId);
    await deleteDoc(eventRef);
  }

  getEventsByDate(date: string): CalendarEvent[] {
    const allEvents = this.events() as CalendarEvent[];
    return allEvents.filter((e: CalendarEvent) => e.date === date);
  }

  getEventsByMonth(year: number, month: number): CalendarEvent[] {
    const allEvents = this.events() as CalendarEvent[];
    const monthStr = String(month + 1).padStart(2, '0');
    const prefix = `${year}-${monthStr}`;
    return allEvents.filter((e: CalendarEvent) => e.date.startsWith(prefix));
  }
}
