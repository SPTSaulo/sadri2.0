import { Injectable, signal, computed, effect } from '@angular/core';

/**
 * Service for detecting network online/offline status
 * Uses signals for reactive state updates
 */
@Injectable({
  providedIn: 'root'
})
export class NetworkService {
  
  // Private writable signal for internal updates
  private readonly _isOnline = signal<boolean>(navigator.onLine);
  
  // Public readonly signal for components
  readonly isOnline = this._isOnline.asReadonly();

  constructor() {
    // Listen to online/offline events
    window.addEventListener('online', () => {
      this._isOnline.set(true);
      console.log('🌐 Network: Online');
    });

    window.addEventListener('offline', () => {
      this._isOnline.set(false);
      console.log('📵 Network: Offline');
    });
  }
}
