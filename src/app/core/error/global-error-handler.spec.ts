import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ToastController } from '@ionic/angular';
import { GlobalErrorHandler } from './global-error-handler';

describe('GlobalErrorHandler', () => {
  let errorHandler: GlobalErrorHandler;
  let mockToastController: any;
  let mockToast: any;

  beforeEach(() => {
    mockToast = {
      present: vi.fn().mockResolvedValue(undefined)
    };

    mockToastController = {
      create: vi.fn().mockResolvedValue(mockToast)
    };

    TestBed.configureTestingModule({
      providers: [
        GlobalErrorHandler,
        { provide: ToastController, useValue: mockToastController }
      ]
    });

    errorHandler = TestBed.inject(GlobalErrorHandler);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('Firebase Auth Errors', () => {
    it('should map auth/user-not-found to Spanish message', async () => {
      const error = { code: 'auth/user-not-found' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0)); // Wait for async toast
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Usuario no encontrado',
          color: 'danger',
          position: 'top',
          duration: 3000
        })
      );
    });

    it('should map auth/wrong-password to Spanish message', async () => {
      const error = { code: 'auth/wrong-password' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Contraseña incorrecta'
        })
      );
    });

    it('should map auth/email-already-in-use to Spanish message', async () => {
      const error = { code: 'auth/email-already-in-use' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Este correo ya está registrado'
        })
      );
    });

    it('should map auth/weak-password to Spanish message', async () => {
      const error = { code: 'auth/weak-password' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'La contraseña es demasiado débil'
        })
      );
    });

    it('should map auth/too-many-requests to Spanish message', async () => {
      const error = { code: 'auth/too-many-requests' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Demasiados intentos. Intenta más tarde'
        })
      );
    });
  });

  describe('Firestore Errors', () => {
    it('should map permission-denied to Spanish message', async () => {
      const error = { code: 'permission-denied' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'No tienes permiso para realizar esta acción'
        })
      );
    });

    it('should map unavailable to Spanish message', async () => {
      const error = { code: 'unavailable' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'No se pudo conectar. Verifica tu conexión a Internet'
        })
      );
    });

    it('should map not-found to Spanish message', async () => {
      const error = { code: 'not-found' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'No se encontró el recurso solicitado'
        })
      );
    });

    it('should map unauthenticated to Spanish message', async () => {
      const error = { code: 'unauthenticated' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Debes iniciar sesión para continuar'
        })
      );
    });
  });

  describe('Storage Errors', () => {
    it('should map storage/unauthorized to Spanish message', async () => {
      const error = { code: 'storage/unauthorized' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'No tienes permiso para acceder a este archivo'
        })
      );
    });

    it('should map storage/quota-exceeded to Spanish message', async () => {
      const error = { code: 'storage/quota-exceeded' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Se ha excedido el límite de almacenamiento'
        })
      );
    });

    it('should map storage/object-not-found to Spanish message', async () => {
      const error = { code: 'storage/object-not-found' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Archivo no encontrado'
        })
      );
    });
  });

  describe('Network Errors', () => {
    it('should map "Failed to fetch" to Spanish message', async () => {
      const error = new Error('Failed to fetch data from server');
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Error de conexión. Verifica tu red'
        })
      );
    });

    it('should map NetworkError to Spanish message', async () => {
      const error = new Error('NetworkError when attempting to fetch resource');
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Error de red. Intenta nuevamente'
        })
      );
    });
  });

  describe('HTTP Errors', () => {
    it('should map 401 status to Spanish message', async () => {
      const error = { status: 401 };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'No autorizado. Inicia sesión nuevamente'
        })
      );
    });

    it('should map 404 status to Spanish message', async () => {
      const error = { status: 404 };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Recurso no encontrado'
        })
      );
    });

    it('should map 500 status to Spanish message', async () => {
      const error = { status: 500 };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Error del servidor'
        })
      );
    });

    it('should map 429 status to Spanish message', async () => {
      const error = { status: 429 };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Demasiadas solicitudes. Intenta más tarde'
        })
      );
    });
  });

  describe('Unknown Errors', () => {
    it('should use default message for unknown error codes', async () => {
      const error = { code: 'some-unknown-error' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Ocurrió un error inesperado'
        })
      );
    });

    it('should use default message for errors without code or status', async () => {
      const error = new Error('Some random error');
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Ocurrió un error inesperado'
        })
      );
    });
  });

  describe('Toast Configuration', () => {
    it('should show toast with correct configuration', async () => {
      const error = { code: 'permission-denied' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith({
        message: 'No tienes permiso para realizar esta acción',
        duration: 3000,
        position: 'top',
        color: 'danger',
        buttons: [
          {
            text: 'OK',
            role: 'cancel'
          }
        ]
      });
      
      expect(mockToast.present).toHaveBeenCalled();
    });

    it('should log error to console', () => {
      const error = new Error('Test error');
      
      errorHandler.handleError(error);
      
      expect(console.error).toHaveBeenCalledWith('Global error:', error);
    });
  });

  describe('Error Handling Robustness', () => {
    it('should handle toast creation failure gracefully', async () => {
      mockToastController.create.mockRejectedValueOnce(new Error('Toast failed'));
      const consoleErrorSpy = vi.spyOn(console, 'error');
      
      const error = { code: 'permission-denied' };
      
      errorHandler.handleError(error);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      // Should log the toast error but not throw
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Failed to show error toast:',
        expect.any(Error)
      );
    });

    it('should handle null error', async () => {
      errorHandler.handleError(null);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Ocurrió un error inesperado'
        })
      );
    });

    it('should handle undefined error', async () => {
      errorHandler.handleError(undefined);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(mockToastController.create).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Ocurrió un error inesperado'
        })
      );
    });
  });
});
