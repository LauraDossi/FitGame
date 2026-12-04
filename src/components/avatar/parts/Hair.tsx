import { Circle, Ellipse, G, Path } from 'react-native-svg';

import { type Ctx, INK, OL } from '../shared';

/* Cabelos (inclusive cacheados) e capuz ninja. */

export type Pt = [x: number, y: number];

/** Pontos ao longo de um arco de elipse (ângulos em graus; 180–360 é a metade de cima). */
export function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number, n: number): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}

/**
 * Cachos: círculos que se fundem num volume só. Primeiro todos os contornos, depois todos os
 * preenchimentos por cima (assim só a borda de fora fica contornada), e um brilho curvo em cada cacho.
 * `core` preenche o miolo de volumes grandes (black power).
 */
export function Curls({ pts, r, fill, core }: { pts: Pt[]; r: number; fill: string; core?: { cx: number; cy: number; rx: number; ry: number } }) {
  return (
    <G>
      {pts.map(([x, y], i) => (
        <Circle key={`o${i}`} cx={x} cy={y} r={r + 1.5} fill={INK} />
      ))}
      {core && <Ellipse {...core} fill={fill} />}
      {pts.map(([x, y], i) => (
        <Circle key={`f${i}`} cx={x} cy={y} r={r} fill={fill} />
      ))}
      {pts.map(([x, y], i) => (
        <Path
          key={`c${i}`}
          d={`M${x - r * 0.5} ${y + r * 0.15} q${r * 0.45} ${-r * 0.65} ${r * 0.9} ${-r * 0.1}`}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={1.1}
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </G>
  );
}

export const sideCurls = (top: number, bottom: number, step: number): Pt[] => {
  const pts: Pt[] = [];
  for (let y = top, i = 0; y <= bottom; y += step, i++) pts.push([81 - (i % 2) * 1.5, y], [119 + (i % 2) * 1.5, y]);
  return pts;
};

/** Volume do cabelo atrás da cabeça e dos ombros (desenhado antes do corpo). */
export function HairBack({ L, u, lookId, crown }: Ctx) {
  if (lookId === 'ninja') return null;
  const fill = u('hair');
  switch (L.hairStyle) {
    case 'longo':
      return <Path d="M80 46 Q77 26 100 25 Q123 26 120 46 L125 104 Q112 110 100 107 Q88 110 75 104 Z" fill={fill} {...OL} />;
    case 'cacheado_longo':
      return (
        <Curls
          pts={[...arc(100, 50, 25, 27, 185, 355, 9), ...[60, 72, 84, 96, 106].flatMap((y): Pt[] => [[77, y], [123, y]]), [86, 108], [114, 108], [100, 110]]}
          r={8}
          fill={fill}
          core={{ cx: 100, cy: 70, rx: 22, ry: 38 }}
        />
      );
    case 'black_power':
      // Embaixo do chapéu de mago não cabe o volume todo.
      if (lookId === 'mago' && !crown) return null;
      return <Curls pts={arc(100, 40, 31, 29, 150, 390, 15)} r={10} fill={fill} core={{ cx: 100, cy: 40, rx: 32, ry: 30 }} />;
    default:
      return null;
  }
}

/** Penteados — valem para qualquer skin que mostre a cabeça. */
export function Hair({ L, u }: Ctx) {
  const fill = u('hair');
  const top = 'M83 49 Q81 29 100 28 Q119 29 117 49 Q113 37 100 36 Q87 37 83 49 Z';
  const shine = <Path d="M90 33 Q95 31 99 32" stroke="rgba(255,255,255,0.35)" strokeWidth={1.4} fill="none" strokeLinecap="round" />;
  switch (L.hairStyle) {
    case 'careca':
      return <Ellipse cx={93} cy={37} rx={6} ry={3} fill="#fff" opacity={0.3} />;
    case 'moicano':
      return (
        <G>
          <Path d="M84 46 Q84 31 100 30 Q116 31 116 46 Q108 38 100 38 Q92 38 84 46 Z" fill={L.hair} opacity={0.3} />
          <Path d="M95 41 Q91 24 100 13 Q109 24 105 41 Q100 37 95 41 Z" fill={fill} {...OL} />
          <Path d="M99 18 Q98 28 99 36" stroke="rgba(255,255,255,0.3)" strokeWidth={1.2} fill="none" />
        </G>
      );
    case 'penteado':
      return (
        <G>
          <Path d="M83 50 Q80 29 100 27 Q120 29 117 50 Q116 41 110 37 L100 44 L90 37 Q84 41 83 50 Z" fill={fill} {...OL} />
          <Path d="M89 33 Q96 30 104 31" stroke="rgba(255,255,255,0.3)" strokeWidth={1.2} fill="none" />
        </G>
      );
    case 'longo':
      return (
        <G>
          <Path d={top} fill={fill} {...OL} />
          <Path d="M84 42 Q79 70 81 96 L89 93 Q86 70 89 47 Z M116 42 Q121 70 119 96 L111 93 Q114 70 111 47 Z" fill={fill} {...OL} />
          {shine}
        </G>
      );
    case 'cacheado':
    case 'cacheado_longo':
      return (
        <G>
          <Path d={top} fill={fill} {...OL} />
          <Curls pts={[...arc(100, 47, 19.5, 21, 190, 350, 9), [92, 31], [100, 29], [108, 31]]} r={6.5} fill={fill} />
          {L.hairStyle === 'cacheado_longo' && <Curls pts={sideCurls(56, 92, 9)} r={5.5} fill={fill} />}
        </G>
      );
    case 'black_power':
      return (
        <G>
          <Path d={top} fill={fill} {...OL} />
          <Curls pts={arc(100, 47, 18.5, 19, 195, 345, 8)} r={5} fill={fill} />
        </G>
      );
    case 'coque':
      return (
        <G>
          <Circle cx={100} cy={23} r={8.5} fill={fill} {...OL} />
          <Path d={top} fill={fill} {...OL} />
          <Path d="M93 29.5 Q100 32 107 29.5" stroke={L.outfit2} strokeWidth={2.2} fill="none" />
          {shine}
        </G>
      );
    default:
      return (
        <G>
          <Path d="M83 49 Q81 29 100 28 Q120 29 117 49 Q115 41 110 39 Q106 43 99 38 Q93 43 87 40 Q84 44 83 49 Z" fill={fill} {...OL} />
          <Path d="M92 33 Q96 31 100 33 M104 32 Q108 31 112 34" stroke="rgba(255,255,255,0.3)" strokeWidth={1.2} fill="none" />
        </G>
      );
  }
}

export function NinjaHood({ L, u }: Ctx) {
  return (
    <G>
      {/* Capuz com abertura só para os olhos */}
      <Path
        fillRule="evenodd"
        d="M79 52 Q77 25 100 24 Q123 25 121 52 Q122 72 112 82 L88 82 Q78 72 79 52 Z M85 48 Q100 44 115 48 L114 59 Q100 57 86 59 Z"
        fill={u('outfit')}
        {...OL}
      />
      <Path d="M90 66 Q100 70 110 66 M92 74 Q100 77 108 74" stroke="rgba(255,255,255,0.12)" strokeWidth={1.5} fill="none" />
      <Path d="M80 40 Q100 34 120 40 L120 46 Q100 40 80 46 Z" fill={L.outfit2} {...OL} />
      <Path d="M120 41 L142 34 L136 44 L146 50 L120 46 Z" fill={L.outfit2} {...OL} />
    </G>
  );
}
