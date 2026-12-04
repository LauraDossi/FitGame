import { Circle, Ellipse, G, Path } from 'react-native-svg';

import { type Ctx, INK, OL, shade } from '../shared';
import { Curls, Hair, NinjaHood, sideCurls } from './Hair';

/* Cabeça: rosto, olhos, boca, chapéu de mago e acessórios. */

export function Head(ctx: Ctx) {
  const { L, u, lookId, crown, eq } = ctx;
  const face = 'M83 50 Q83 31 100 30 Q117 31 117 50 Q117 64 110 71 Q104 77 100 77 Q96 77 90 71 Q83 64 83 50 Z';
  return (
    <G>
      {/* Pescoço com sombra sob o queixo */}
      <Path d="M93 68 L93 86 Q100 91 107 86 L107 68 Z" fill={u('skin')} {...OL} />
      <Path d="M93 74 Q100 80 107 74 L107 70 L93 70 Z" fill="rgba(0,0,0,0.18)" />
      <Ellipse cx={83} cy={55} rx={4} ry={6} fill={u('skin')} {...OL} />
      <Ellipse cx={117} cy={55} rx={4} ry={6} fill={u('skin')} {...OL} />
      <Path d={face} fill={u('skin')} {...OL} />
      {/* Sombra lateral do rosto */}
      <Path d="M112 40 Q117 50 115 62 Q112 70 106 75 Q114 64 112 40 Z" fill="rgba(0,0,0,0.12)" />
      <Path d="M88 62 Q91 64 93 62 M107 62 Q109 64 112 62" stroke="#e8908a" strokeOpacity={0.5} strokeWidth={2.5} strokeLinecap="round" />

      <Eyes {...ctx} />
      {/* Nariz */}
      <Path d="M100 55 Q98.5 61 97 63.5 Q100 65.5 103 63.5" stroke={shade(L.skin, -0.4)} strokeWidth={1.3} fill="none" strokeLinecap="round" />
      <Mouth {...ctx} />

      {lookId === 'mago' && <Wizard {...ctx} />}
      {lookId === 'ninja' && <NinjaHood {...ctx} />}
      {(lookId === 'basico' || lookId === 'guerreiro' || lookId === 'vampiro') && <Hair {...ctx} />}
      {eq.acc === 'oculos' && <Visor u={u} />}
      {crown && <Crown u={u} />}
    </G>
  );
}

export function Visor({ u }: Pick<Ctx, 'u'>) {
  return (
    <G>
      <Path d="M83 49 Q100 45 117 49 L116 58 Q108 61 101 56 L99 56 Q92 61 84 58 Z" fill={u('visor')} opacity={0.92} {...OL} />
      <Path d="M87 51 Q93 49 97 51" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" opacity={0.8} />
    </G>
  );
}

export function Crown({ u }: Pick<Ctx, 'u'>) {
  return (
    <G>
      <Path d="M83 36 L85 19 L93 28 L100 14 L107 28 L115 19 L117 36 Q100 41 83 36 Z" fill={u('gold')} {...OL} />
      <Circle cx={100} cy={29} r={2.6} fill="#e03131" {...OL} strokeWidth={0.8} />
      <Circle cx={89} cy={32} r={1.8} fill="#1c7ed6" />
      <Circle cx={111} cy={32} r={1.8} fill="#1c7ed6" />
    </G>
  );
}

export function Eyes({ L, lookId }: Ctx) {
  const brow = shade(L.hair, -0.1);
  return (
    <G>
      {[93, 107].map((x) => (
        <G key={x}>
          <Path d={`M${x - 5} 54 Q${x} 50 ${x + 5} 54 Q${x} 57.5 ${x - 5} 54 Z`} fill="#fff" />
          <Circle cx={x} cy={54.2} r={2.5} fill={L.eyes} />
          <Circle cx={x} cy={54.2} r={1.2} fill="#111" />
          <Circle cx={x + 0.9} cy={53.3} r={0.7} fill="#fff" />
          <Path d={`M${x - 5.5} 54 Q${x} 49.5 ${x + 5.5} 54`} stroke={INK} strokeWidth={1.3} fill="none" strokeLinecap="round" />
        </G>
      ))}
      {/* Sobrancelhas */}
      <Path
        d={lookId === 'vampiro' ? 'M87 49.5 L98 47 M113 49.5 L102 47' : 'M87 48.5 Q92.5 45.5 98 47.5 M113 48.5 Q107.5 45.5 102 47.5'}
        stroke={brow}
        strokeWidth={lookId === 'mago' ? 2.6 : 2}
        strokeLinecap="round"
        fill="none"
      />
      {lookId === 'vampiro' && <Path d="M88 57 Q93 59 98 57 M102 57 Q107 59 112 57" stroke="#9c36b5" strokeOpacity={0.4} strokeWidth={1.2} fill="none" />}
    </G>
  );
}

export function Mouth({ lookId }: Ctx) {
  if (lookId === 'mago' || lookId === 'ninja') return null; // escondida pela barba / máscara
  return (
    <G>
      <Path d="M95 69 Q100 71.5 105 69" stroke="#8a3b3b" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <Path d="M97.5 71.5 Q100 72.8 102.5 71.5" stroke="rgba(0,0,0,0.15)" strokeWidth={1} fill="none" />
      {lookId === 'vampiro' && <Path d="M96.5 69.6 l0.9 3 l0.9 -2.7 Z M101.7 69.9 l0.9 2.7 l0.9 -3 Z" fill="#fff" {...OL} strokeWidth={0.5} />}
    </G>
  );
}

export function Wizard(ctx: Ctx) {
  const { L, u, crown } = ctx;
  const curly = L.hairStyle === 'cacheado' || L.hairStyle === 'cacheado_longo' || L.hairStyle === 'black_power';
  return (
    <G>
      {/* Sob o chapéu só aparecem as laterais do cabelo; com a coroa, o penteado inteiro */}
      {!crown && L.hairStyle === 'longo' && (
        <Path d="M83 44 Q78 62 82 78 L88 72 Q85 60 86 48 Z M117 44 Q122 62 118 78 L112 72 Q115 60 114 48 Z" fill={u('hair')} {...OL} />
      )}
      {!crown && curly && <Curls pts={sideCurls(46, L.hairStyle === 'cacheado_longo' ? 82 : 55, 9)} r={5} fill={u('hair')} />}
      {!crown && !curly && L.hairStyle !== 'longo' && L.hairStyle !== 'careca' && (
        <Path d="M83 42 Q80 52 84 60 L87 56 Q86 50 87 45 Z M117 42 Q120 52 116 60 L113 56 Q114 50 113 45 Z" fill={u('hair')} {...OL} />
      )}
      {crown && <Hair {...ctx} />}
      <Path
        d="M84 58 Q83 82 91 95 Q100 108 109 95 Q117 82 116 58 Q112 68 106 66 Q100 64 94 66 Q88 68 84 58 Z"
        fill={u('hair')}
        {...OL}
      />
      <Path d="M93 76 Q94 88 98 98 M100 72 L100 102 M107 76 Q106 88 102 98" stroke={shade(L.hair, -0.3)} strokeWidth={1} fill="none" />
      <Path d="M90 66 Q95 61 100 64.5 Q105 61 110 66 Q105 69 100 67 Q95 69 90 66 Z" fill={shade(L.hair, 0.15)} {...OL} strokeWidth={1.2} />
      {!crown && (
        <G>
          <Ellipse cx={100} cy={37} rx={31} ry={6.5} fill={shade(L.outfit, -0.25)} {...OL} />
          <Path d="M80 37 Q85 20 95 9 Q104 -1 119 2 Q109 6 107 14 Q112 25 120 37 Z" fill={u('outfit')} {...OL} />
          <Path d="M82 33 Q100 38 118 33 L119 37 Q100 42 81 37 Z" fill={u('outfit2')} {...OL} strokeWidth={1} />
          <Path d="M97 22 l1.6 -4 l1.6 4 l4.2 0.4 l-3.2 2.7 l1 4.1 l-3.6 -2.2 l-3.6 2.2 l1 -4.1 l-3.2 -2.7 Z" fill="#ffe066" {...OL} strokeWidth={0.8} />
          <Path d="M110 14 Q106 16 107 20 Q103 17 106 13 Z" fill="#ffe066" />
        </G>
      )}
    </G>
  );
}
