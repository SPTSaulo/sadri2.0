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
  serverTimestamp
} from '@angular/fire/firestore';
import { toSignal } from '@angular/core/rxjs-interop';
import { environment } from '@environments/environment';

export interface MapPin {
  id?: string;
  tripId: string;
  lat: number;
  lng: number;
  coupleId: string;
  createdAt?: any;
  updatedAt?: any;
}

@Injectable({
  providedIn: 'root'
})
export class MapPinService {
  private firestore = inject(Firestore);
  private collectionRef = collection(this.firestore, 'map_pins');

  readonly loading = signal(false);

  private pinsQuery = query(
    this.collectionRef,
    where('coupleId', '==', environment.coupleId)
  );

  readonly pins = toSignal(
    collectionData(this.pinsQuery, { idField: 'id' }),
    { initialValue: [] }
  ) as any;

  async addPin(pin: Omit<MapPin, 'id' | 'coupleId' | 'createdAt' | 'updatedAt'>): Promise<void> {
    this.loading.set(true);
    try {
      await addDoc(this.collectionRef, {
        ...pin,
        coupleId: environment.coupleId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } finally {
      this.loading.set(false);
    }
  }

  async updatePin(pinId: string, updates: Partial<MapPin>): Promise<void> {
    const pinRef = doc(this.firestore, 'map_pins', pinId);
    await updateDoc(pinRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  }

  async deletePin(pinId: string): Promise<void> {
    const pinRef = doc(this.firestore, 'map_pins', pinId);
    await deleteDoc(pinRef);
  }
}
