import type { Slot } from '../types';

/* Itens da loja. */

export type Item = { id: string; slot: Slot; name: string; price: number; power: number };

export const ITEMS: Item[] = [
  { id: 'cajado', slot: 'weapon', name: 'Cajado Cósmico', price: 0, power: 60 },
  { id: 'arco', slot: 'weapon', name: 'Arco Relâmpago', price: 600, power: 90 },
  { id: 'espada', slot: 'weapon', name: 'Espada Flamejante', price: 800, power: 120 },
  { id: 'machado', slot: 'weapon', name: 'Machado do Titã', price: 1200, power: 160 },
  { id: 'manto', slot: 'armor', name: 'Manto do Titã', price: 0, power: 50 },
  { id: 'aco', slot: 'armor', name: 'Armadura de Aço', price: 700, power: 100 },
  { id: 'dragao', slot: 'armor', name: 'Escamas de Dragão', price: 1400, power: 170 },
  { id: 'oculos', slot: 'acc', name: 'Óculos Neon', price: 300, power: 5 },
  { id: 'coroa', slot: 'acc', name: 'Coroa Real', price: 1500, power: 20 },
  { id: 'mago', slot: 'skin', name: 'Skin Mago', price: 400, power: 0 },
  { id: 'guerreiro', slot: 'skin', name: 'Skin Guerreiro', price: 500, power: 0 },
  { id: 'ninja', slot: 'skin', name: 'Skin Ninja', price: 650, power: 0 },
  { id: 'vampiro', slot: 'skin', name: 'Skin Vampiro', price: 900, power: 0 },
];

export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

export const SHOP_CATS: { id: string; label: string; slots: Slot[] }[] = [
  { id: 'weapon', label: 'Armas', slots: ['weapon'] },
  { id: 'armor', label: 'Armaduras', slots: ['armor'] },
  { id: 'visual', label: 'Visual', slots: ['skin', 'acc'] },
];

export const SLOT_LABEL: Record<Slot, string> = { weapon: 'Arma', armor: 'Armadura', skin: 'Skin', acc: 'Acessório' };
