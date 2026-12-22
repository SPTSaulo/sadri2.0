/**
 * Type definitions for the couples PWA application
 */

export type DateCategory = 'planes' | 'peliculas' | 'libros';
export type DateContext = 'en_casa' | 'fuera' | 'economico';
export type ExpenseCategory = 'super' | 'cine' | 'restaurante' | 'transporte' | 'otro';

export interface Location {
  lat: number;
  lng: number;
  name?: string;
}
