import type { HairStyle } from '../types';

/* Opções de personalização do herói (cabelo, pele, olhos). */

export const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'curto', label: 'Curto' },
  { id: 'longo', label: 'Longo' },
  { id: 'cacheado', label: 'Cacheado' },
  { id: 'cacheado_longo', label: 'Cacheado longo' },
  { id: 'black_power', label: 'Black power' },
  { id: 'penteado', label: 'Penteado' },
  { id: 'moicano', label: 'Moicano' },
  { id: 'coque', label: 'Coque' },
  { id: 'careca', label: 'Careca' },
];

export const SKIN_TONES = ['#f8d9c0', '#f0c4a0', '#e3b088', '#c98d62', '#a86b45', '#7a4a2e', '#4f3020', '#ece4f2'];

export const HAIR_COLORS = [
  '#111111', '#3b2414', '#6b4423', '#a0522d', '#b4432c', '#e8c15a', '#e9ecef', '#4c6ef5', '#f06595', '#7950f2', '#37b24d',
];

export const EYE_COLORS = ['#3d2b1f', '#6b4423', '#4dabf7', '#1c7ed6', '#40c057', '#868e96', '#f59f00', '#e03131', '#9775fa'];
