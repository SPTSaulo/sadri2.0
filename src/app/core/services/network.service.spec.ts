import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { NetworkService } from './network.service';

describe('NetworkService', () => {
  let service: NetworkService;
  let originalOnLine: boolean;

  beforeEach(() => {
    // Store original navigator.onLine value
    originalOnLine = navigator.onLine;
    
    TestBed.configureTestingModule({
      providers: [NetworkService]
    });
    
    service = TestBed.inject(NetworkService);
  });

  afterEach(() => {
    // Restore original navigator.onLine value
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: originalOnLine
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize isOnline signal with navigator.onLine value', () => {
    // Mock navigator.onLine to be true
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: true
    });
    
    const newService = new NetworkService();
    expect(newService.isOnline()).toBe(true);
  });

  it('should update isOnline signal when online event fires', () => {
    // Manually set to offline first
    service['_isOnline'].set(false);
    expect(service.isOnline()).toBe(false);

    // Dispatch online event
    window.dispatchEvent(new Event('online'));

    // Signal should now be true
    expect(service.isOnline()).toBe(true);
  });

  it('should update isOnline signal when offline event fires', () => {
    // Manually set to online first
    service['_isOnline'].set(true);
    expect(service.isOnline()).toBe(true);

    // Dispatch offline event
    window.dispatchEvent(new Event('offline'));

    // Signal should now be false
    expect(service.isOnline()).toBe(false);
  });

  it('should provide readonly signal that cannot be modified externally', () => {
    const readonlySignal = service.isOnline;
    
    // Verify it's a function (signal)
    expect(typeof readonlySignal).toBe('function');
    
    // Verify it doesn't have a set method (readonly)
    expect((readonlySignal as any).set).toBeUndefined();
  });

  it('should respond to multiple online/offline events', () => {
    // Start offline
    service['_isOnline'].set(false);
    expect(service.isOnline()).toBe(false);

    // Go online
    window.dispatchEvent(new Event('online'));
    expect(service.isOnline()).toBe(true);

    // Go offline
    window.dispatchEvent(new Event('offline'));
    expect(service.isOnline()).toBe(false);

    // Go online again
    window.dispatchEvent(new Event('online'));
    expect(service.isOnline()).toBe(true);
  });
});
