import { ErrorHandler, inject, Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private toastController = inject(ToastController);

  handleError(error: any): void {
    console.error('Global error:', error);

    // Determine user-friendly message
    const message = this.getErrorMessage(error);

    // Show toast notification
    this.showErrorToast(message);

    // Log to analytics/monitoring service (future enhancement)
    // this.analyticsService.logError(error);
  }

  /**
   * Map error codes to user-friendly Spanish messages
   */
  private getErrorMessage(error: any): string {
    // Firebase Auth errors
    if (error?.code) {
      const firebaseMessages: Record<string, string> = {
        // Auth errors
        'auth/user-not-found': 'Usuario no encontrado',
        'auth/wrong-password': 'Contraseña incorrecta',
        'auth/email-already-in-use': 'Este correo ya está registrado',
        'auth/weak-password': 'La contraseña es demasiado débil',
        'auth/invalid-email': 'Correo electrónico inválido',
        'auth/user-disabled': 'Esta cuenta ha sido deshabilitada',
        'auth/too-many-requests': 'Demasiados intentos. Intenta más tarde',
        'auth/network-request-failed': 'Error de conexión. Verifica tu red',
        
        // Firestore errors
        'permission-denied': 'No tienes permiso para realizar esta acción',
        'unavailable': 'No se pudo conectar. Verifica tu conexión a Internet',
        'not-found': 'No se encontró el recurso solicitado',
        'already-exists': 'Este recurso ya existe',
        'resource-exhausted': 'Se ha excedido el límite de solicitudes',
        'failed-precondition': 'La operación no puede completarse en el estado actual',
        'aborted': 'La operación fue cancelada',
        'out-of-range': 'Valor fuera del rango permitido',
        'unimplemented': 'Esta funcionalidad no está disponible',
        'internal': 'Error interno del servidor',
        'data-loss': 'Se perdieron datos durante la operación',
        'unauthenticated': 'Debes iniciar sesión para continuar',
        
        // Storage errors
        'storage/unauthorized': 'No tienes permiso para acceder a este archivo',
        'storage/canceled': 'La operación fue cancelada',
        'storage/unknown': 'Error desconocido al procesar el archivo',
        'storage/object-not-found': 'Archivo no encontrado',
        'storage/bucket-not-found': 'Almacenamiento no encontrado',
        'storage/project-not-found': 'Proyecto no encontrado',
        'storage/quota-exceeded': 'Se ha excedido el límite de almacenamiento',
        'storage/unauthenticated': 'Debes iniciar sesión para subir archivos',
        'storage/retry-limit-exceeded': 'Demasiados intentos. Intenta más tarde',
        'storage/invalid-checksum': 'El archivo está corrupto',
        'storage/invalid-event-name': 'Nombre de evento inválido',
        'storage/invalid-url': 'URL inválida',
        'storage/invalid-argument': 'Argumento inválido',
        'storage/no-default-bucket': 'No hay almacenamiento configurado',
        'storage/cannot-slice-blob': 'El archivo no se puede procesar',
        'storage/server-file-wrong-size': 'El tamaño del archivo no coincide'
      };

      if (firebaseMessages[error.code]) {
        return firebaseMessages[error.code];
      }
    }

    // Network errors
    if (error?.message?.includes('Failed to fetch')) {
      return 'Error de conexión. Verifica tu red';
    }

    if (error?.message?.includes('NetworkError')) {
      return 'Error de red. Intenta nuevamente';
    }

    // HTTP errors
    if (error?.status) {
      const httpMessages: Record<number, string> = {
        400: 'Solicitud inválida',
        401: 'No autorizado. Inicia sesión nuevamente',
        403: 'Acceso prohibido',
        404: 'Recurso no encontrado',
        408: 'Tiempo de espera agotado',
        429: 'Demasiadas solicitudes. Intenta más tarde',
        500: 'Error del servidor',
        502: 'Servicio no disponible temporalmente',
        503: 'Servicio no disponible',
        504: 'Tiempo de espera del servidor agotado'
      };

      if (httpMessages[error.status]) {
        return httpMessages[error.status];
      }
    }

    // Default fallback message
    return 'Ocurrió un error inesperado';
  }

  private async showErrorToast(message: string): Promise<void> {
    try {
      const toast = await this.toastController.create({
        message,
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
      await toast.present();
    } catch (toastError) {
      // Fallback if toast fails (e.g., during testing or initialization)
      console.error('Failed to show error toast:', toastError);
    }
  }
}
