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
import { Storage, ref, uploadBytes, getDownloadURL, deleteObject } from '@angular/fire/storage';
import { toSignal } from '@angular/core/rxjs-interop';
import { environment } from '@environments/environment';

export interface Trip {
  id?: string;
  name: string;
  emoji: string;
  photoUrls: string[];
  gradient: string;
  coupleId: string;
  createdAt?: any;
  updatedAt?: any;
}

@Injectable({
  providedIn: 'root'
})
export class TripService {
  private firestore = inject(Firestore);
  private storage = inject(Storage);
  private collectionRef = collection(this.firestore, 'trips');

  readonly loading = signal(false);

  private tripsQuery = query(
    this.collectionRef,
    where('coupleId', '==', environment.coupleId),
    orderBy('createdAt', 'desc')
  );

  readonly trips = toSignal(
    collectionData(this.tripsQuery, { idField: 'id' }),
    { initialValue: [] }
  ) as any;

  async addTrip(trip: Omit<Trip, 'id' | 'coupleId' | 'createdAt' | 'updatedAt' | 'photoUrls'> & { photoUrls?: string[] }): Promise<string> {
    this.loading.set(true);
    try {
      const docRef = await addDoc(this.collectionRef, {
        ...trip,
        photoUrls: trip.photoUrls || [],
        coupleId: environment.coupleId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return docRef.id;
    } finally {
      this.loading.set(false);
    }
  }

  async updateTrip(tripId: string, updates: Partial<Trip>): Promise<void> {
    const tripRef = doc(this.firestore, 'trips', tripId);
    await updateDoc(tripRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  }

  async deleteTrip(tripId: string): Promise<void> {
    // TODO: Eliminar fotos asociadas de Storage
    const tripRef = doc(this.firestore, 'trips', tripId);
    await deleteDoc(tripRef);
  }

  async uploadPhoto(tripId: string, photoBlob: Blob, fileName: string): Promise<string> {
    const path = `trips/${environment.coupleId}/${tripId}/${Date.now()}_${fileName}`;
    const storageRef = ref(this.storage, path);
    
    await uploadBytes(storageRef, photoBlob);
    const downloadURL = await getDownloadURL(storageRef);
    
    // Actualizar trip con nueva URL
    const currentTrips = this.trips() as Trip[];
    const trip = currentTrips.find((t: Trip) => t.id === tripId);
    if (trip) {
      const newPhotoUrls = [...trip.photoUrls, downloadURL];
      await this.updateTrip(tripId, { photoUrls: newPhotoUrls });
    }
    
    return downloadURL;
  }

  async uploadMultiplePhotos(tripId: string, files: File[]): Promise<string[]> {
    const uploadPromises = files.map(file => 
      this.uploadPhoto(tripId, file, file.name)
    );
    return Promise.all(uploadPromises);
  }

  async deletePhoto(tripId: string, photoUrl: string): Promise<void> {
    // Eliminar de Storage
    const storageRef = ref(this.storage, photoUrl);
    await deleteObject(storageRef);

    // Actualizar trip
    const currentTrips = this.trips() as Trip[];
    const trip = currentTrips.find((t: Trip) => t.id === tripId);
    if (trip) {
      const newPhotoUrls = trip.photoUrls.filter(url => url !== photoUrl);
      await this.updateTrip(tripId, { photoUrls: newPhotoUrls });
    }
  }
}
