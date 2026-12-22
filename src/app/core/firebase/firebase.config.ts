import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import {
  provideFirestore,
  getFirestore,
  enableIndexedDbPersistence,
  enableMultiTabIndexedDbPersistence
} from '@angular/fire/firestore';
import { provideStorage, getStorage } from '@angular/fire/storage';
import { provideMessaging, getMessaging } from '@angular/fire/messaging';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { environment } from '../../../environments/environment';

/**
 * Provides Firebase services for the application
 * 
 * Includes:
 * - Firebase App initialization
 * - Authentication
 * - Firestore with offline persistence
 * - Storage for media files
 * - Cloud Messaging for push notifications
 */
export function provideFirebase(): EnvironmentProviders {
  return makeEnvironmentProviders([
    // Initialize Firebase app
    provideFirebaseApp(() => initializeApp(environment.firebase)),

    // Firebase Authentication
    provideAuth(() => getAuth()),

    // Firestore with offline persistence
    provideFirestore(() => {
      const firestore = getFirestore();
      
      // Enable offline persistence (single-tab only for stability)
      enableIndexedDbPersistence(firestore).catch((err) => {
        if (err.code === 'failed-precondition') {
          console.warn('Firestore persistence failed: Multiple tabs open');
        } else if (err.code === 'unimplemented') {
          console.warn('Firestore persistence not available in this browser');
        } else {
          console.error('Error enabling Firestore persistence:', err);
        }
      });

      return firestore;
    }),

    // Firebase Storage for photos and media
    provideStorage(() => getStorage()),

    // Firebase Cloud Messaging for push notifications
    provideMessaging(() => {
      try {
        return getMessaging();
      } catch (err) {
        // Messaging is not supported in all browsers (e.g., Safari on iOS)
        console.warn('Firebase Messaging not available:', err);
        // Return null will be handled by consumers
        return null as any;
      }
    })
  ]);
}
