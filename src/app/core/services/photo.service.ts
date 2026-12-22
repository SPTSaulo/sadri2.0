import { Injectable, inject, signal } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  addDoc,
  doc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  orderBy
} from '@angular/fire/firestore';
import {
  Storage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject
} from '@angular/fire/storage';
import { toSignal } from '@angular/core/rxjs-interop';
import { Photo } from '@app/core/models';
import { environment } from '@environments/environment';
import { TripService } from './trip.service';

@Injectable({
  providedIn: 'root'
})
export class PhotoService {
  private firestore = inject(Firestore);
  private storage = inject(Storage);
  private tripService = inject(TripService);
  private collectionRef = collection(this.firestore, 'photos');

  readonly uploadProgress = signal(0);
  readonly uploading = signal(false);

  async uploadPhoto(file: File, tripId: string, caption?: string): Promise<Photo> {
    this.uploading.set(true);
    this.uploadProgress.set(0);

    try {
      const compressed = await this.compressImage(file);
      const thumbnail = await this.generateThumbnail(file);
      const timestamp = Date.now();

      const fullPath = 'couples/' + environment.coupleId + '/photos/' + tripId + '/' + timestamp + '_full.jpg';
      const fullRef = ref(this.storage, fullPath);
      const fullUploadTask = uploadBytesResumable(fullRef, compressed);

      fullUploadTask.on('state_changed', (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 50;
        this.uploadProgress.set(progress);
      });

      await fullUploadTask;
      const fullUrl = await getDownloadURL(fullRef);

      const thumbPath = 'couples/' + environment.coupleId + '/photos/' + tripId + '/' + timestamp + '_thumb.jpg';
      const thumbRef = ref(this.storage, thumbPath);
      const thumbUploadTask = uploadBytesResumable(thumbRef, thumbnail);

      thumbUploadTask.on('state_changed', (snapshot) => {
        const progress = 50 + (snapshot.bytesTransferred / snapshot.totalBytes) * 50;
        this.uploadProgress.set(progress);
      });

      await thumbUploadTask;
      const thumbUrl = await getDownloadURL(thumbRef);

      const photoData = {
        coupleId: environment.coupleId,
        tripId,
        url: fullUrl,
        thumbnailUrl: thumbUrl,
        caption,
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(this.collectionRef, photoData);
      // Photo count is tracked via photoUrls array length
      this.uploadProgress.set(100);

      return { id: docRef.id, ...photoData } as Photo;

    } finally {
      this.uploading.set(false);
      this.uploadProgress.set(0);
    }
  }

  getPhotosForTrip(tripId: string) {
    const photosQuery = query(
      this.collectionRef,
      where('coupleId', '==', environment.coupleId),
      where('tripId', '==', tripId),
      orderBy('createdAt', 'desc')
    );

    return toSignal(
      collectionData(photosQuery, { idField: 'id' }) as any,
      { initialValue: [] as Photo[] }
    );
  }

  async deletePhoto(photoId: string, url: string, thumbnailUrl: string): Promise<void> {
    const fullRef = ref(this.storage, url);
    const thumbRef = ref(this.storage, thumbnailUrl);
    
    await Promise.all([deleteObject(fullRef), deleteObject(thumbRef)]);

    const photoRef = doc(this.firestore, 'photos', photoId);
    await deleteDoc(photoRef);
  }

  private async compressImage(file: File): Promise<Blob> {
    if (file.size < 2 * 1024 * 1024) {
      return file;
    }

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_DIM = 1920;
          
          let width = img.width;
          let height = img.height;

          if (width > height && width > MAX_DIM) {
            height = (height * MAX_DIM) / width;
            width = MAX_DIM;
          } else if (height > MAX_DIM) {
            width = (width * MAX_DIM) / height;
            height = MAX_DIM;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.85);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  private async generateThumbnail(file: File): Promise<Blob> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_DIM = 400;
          
          let width = img.width;
          let height = img.height;

          if (width > height && width > MAX_DIM) {
            height = (height * MAX_DIM) / width;
            width = MAX_DIM;
          } else if (height > MAX_DIM) {
            width = (width * MAX_DIM) / height;
            height = MAX_DIM;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.7);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }
}

