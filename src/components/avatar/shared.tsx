import { Defs, LinearGradient, RadialGradient, Stop } from 'react-native-svg';

import type { HairStyle, Slot } from '@/game/types';

/* Paleta, contorno e degradês compartilhados por todas as partes do avatar. */

export type Equip = Record<Slot, string | null>;

/** Aparência base de cada skin (sem skin = "basico": camiseta, jeans e tênis). */
export const LOOKS = {
  // Sem skin: roupa simples (camiseta, jeans e tênis).
  basico: { skin: '#f0c4a0', outfit: '#e9ecef', outfit2: '#adb5bd', pants: '#364fc7', boots: '#f8f9fa', hair: '#5c3b1e', eyes: '#6b4423', cape: '#495057' },
  mago: { skin: '#f0c4a0', outfit: '#3b5bdb', outfit2: '#e8b84a', pants: '#2b3f9e', boots: '#4a3424', hair: '#e9ecef', eyes: '#4dabf7', cape: '#6741d9' },
  guerreiro: { skin: '#f0c4a0', outfit: '#c92a2a', outfit2: '#f2b632', pants: '#1c3faa', boots: '#8a1c1c', hair: '#5c3b1e', eyes: '#6b4423', cape: '#c92a2a' },
  ninja: { skin: '#e3b088', outfit: '#25262b', outfit2: '#c92a2a', pants: '#25262b', boots: '#141517', hair: '#141517', eyes: '#3d2b1f', cape: '#25262b' },
  vampiro: { skin: '#ece4f2', outfit: '#1c1c1f', outfit2: '#a61e4d', pants: '#1c1c1f', boots: '#0f0f10', hair: '#111111', eyes: '#e03131', cape: '#141414' },
};
export type LookId = keyof typeof LOOKS;
export const DEFAULT_STYLE: Record<LookId, HairStyle> = { basico: 'curto', mago: 'longo', guerreiro: 'curto', ninja: 'curto', vampiro: 'penteado' };
export type Palette = (typeof LOOKS)[LookId] & { hairStyle: HairStyle };

/** Ajustes de aparência: personalização do jogador e visual dos outros atletas. */
export type Look = Partial<{ skin: string; outfit: string; pants: string; hair: string; eyes: string; hairStyle: HairStyle }>;

// Coordenadas do desenho (viewBox 0 0 200 300). O rosto fica centrado em (100, 54).
export const FULL_BOX = '0 0 200 300';
export const FACE_BOX = '68 22 64 64';
export const INK = '#1a1030'; // cor do contorno
export const OL = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round' as const };

/** Clareia (amt > 0) ou escurece (amt < 0) uma cor hex. */
export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const target = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  const mix = (c: number) => Math.round((target - c) * p + c);
  const r = mix(n >> 16);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** Degradê com luz vindo da esquerda, que dá volume às formas. */
export function Shade({ id, color, vertical }: { id: string; color: string; vertical?: boolean }) {
  return (
    <LinearGradient id={id} x1="0" y1="0" x2={vertical ? '0' : '1'} y2={vertical ? '1' : '0.25'}>
      <Stop offset="0" stopColor={shade(color, 0.22)} />
      <Stop offset="0.45" stopColor={color} />
      <Stop offset="1" stopColor={shade(color, -0.38)} />
    </LinearGradient>
  );
}

export type Ctx = { L: Palette; u: (name: string) => string; lookId: LookId; eq: Equip; crown: boolean };

export function AvatarDefs({ id, L, capeColor }: { id: (name: string) => string; L: Palette; capeColor: string }) {
  return (
    <Defs>
      <Shade id={id('skin')} color={L.skin} />
      <Shade id={id('outfit')} color={L.outfit} />
      <Shade id={id('outfit2')} color={L.outfit2} />
      <Shade id={id('pants')} color={L.pants} />
      <Shade id={id('boots')} color={L.boots} />
      <Shade id={id('hair')} color={L.hair} />
      <Shade id={id('cape')} color={capeColor} />
      <Shade id={id('steel')} color="#aeb6bf" />
      <Shade id={id('dragon')} color="#2f9e44" />
      <Shade id={id('gold')} color="#f2b632" />
      <Shade id={id('wood')} color="#8d5a2b" />
      <LinearGradient id={id('flame')} x1="0" y1="1" x2="0" y2="0">
        <Stop offset="0" stopColor="#ffe066" />
        <Stop offset="0.5" stopColor="#ff922b" />
        <Stop offset="1" stopColor="#e03131" />
      </LinearGradient>
      <LinearGradient id={id('visor')} x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor="#22d3ee" />
        <Stop offset="1" stopColor="#d946ef" />
      </LinearGradient>
      <RadialGradient id={id('orb')} cx="0.38" cy="0.35" r="0.7">
        <Stop offset="0" stopColor="#ffffff" />
        <Stop offset="0.35" stopColor="#d0bfff" />
        <Stop offset="1" stopColor="#6741d9" />
      </RadialGradient>
      <RadialGradient id={id('glow')} cx="0.5" cy="0.5" r="0.5">
        <Stop offset="0" stopColor="#b197fc" stopOpacity="0.7" />
        <Stop offset="1" stopColor="#b197fc" stopOpacity="0" />
      </RadialGradient>
    </Defs>
  );
}
