import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { type Ctx, INK, OL, shade } from '../shared';

/* Corpo: capa, pernas, tronco, armaduras e braços. */

export function Cape({ eq, lookId, u }: Ctx) {
  if (eq.armor === 'manto')
    return (
      <G>
        <Path d="M70 88 Q100 80 130 88 Q148 170 154 282 Q128 288 100 284 Q72 288 46 282 Q52 170 70 88 Z" fill={u('cape')} {...OL} />
        <Path d="M78 120 Q70 200 62 280 M100 110 L100 284 M122 120 Q130 200 138 280" stroke="rgba(0,0,0,0.25)" strokeWidth={2} fill="none" />
      </G>
    );
  if (lookId === 'guerreiro')
    return (
      <G>
        <Path
          d="M72 88 Q100 82 128 88 Q144 170 148 276 Q136 270 124 280 Q112 270 100 280 Q88 270 76 280 Q64 270 52 276 Q56 170 72 88 Z"
          fill={u('cape')}
          {...OL}
        />
        <Path d="M84 120 Q78 200 76 276 M116 120 Q122 200 124 276" stroke="rgba(0,0,0,0.25)" strokeWidth={2} fill="none" />
      </G>
    );
  if (lookId === 'vampiro')
    return (
      <G>
        <Path d="M68 86 Q100 78 132 86 Q152 170 156 284 Q100 294 44 284 Q48 170 68 86 Z" fill={u('cape')} {...OL} />
        <Path d="M74 92 Q60 180 54 280 L62 282 Q68 180 80 96 Z M126 92 Q140 180 146 280 L138 282 Q132 180 120 96 Z" fill="#a61e4d" />
        {/* Gola alta */}
        <Path d="M78 88 L60 46 Q74 54 92 82 Z M122 88 L140 46 Q126 54 108 82 Z" fill="#a61e4d" {...OL} />
      </G>
    );
  return null;
}

export function Legs({ L, u, lookId }: Ctx) {
  if (lookId === 'mago')
    return (
      <G>
        <Ellipse cx={88} cy={284} rx={11} ry={5} fill={u('boots')} {...OL} />
        <Ellipse cx={112} cy={284} rx={11} ry={5} fill={u('boots')} {...OL} />
        <Path d="M80 150 Q72 214 62 280 Q100 292 138 280 Q128 214 120 150 Z" fill={u('outfit')} {...OL} />
        <Path d="M90 172 Q86 226 80 284 M110 172 Q114 226 120 284" stroke={shade(L.outfit, -0.35)} strokeWidth={2} fill="none" />
        <Path d="M64 272 Q100 284 136 272 L138 280 Q100 292 62 280 Z" fill={u('outfit2')} {...OL} />
      </G>
    );
  return (
    <G>
      <Path d="M79 164 L99 164 L98 222 Q97 248 96 268 L85 268 Q83 246 82 222 Q78 196 79 164 Z" fill={u('pants')} {...OL} />
      <Path d="M121 164 L101 164 L102 222 Q103 248 104 268 L115 268 Q117 246 118 222 Q122 196 121 164 Z" fill={u('pants')} {...OL} />
      <Path d="M86 220 Q90 224 95 220 M105 220 Q110 224 114 220" stroke={shade(L.pants, -0.4)} strokeWidth={1.5} fill="none" />
      <Path d="M83 260 L98 260 L99 279 Q99 286 92 286 L74 286 Q69 286 71 281 Q75 275 83 273 Z" fill={u('boots')} {...OL} />
      <Path d="M117 260 L102 260 L101 279 Q101 286 108 286 L126 286 Q131 286 129 281 Q125 275 117 273 Z" fill={u('boots')} {...OL} />
      <Path d="M83 260 L98 260 L98 265 L83 265 Z M102 260 L117 260 L117 265 L102 265 Z" fill={shade(L.boots, 0.25)} {...OL} strokeWidth={1} />
    </G>
  );
}

export function Torso({ L, u, lookId, eq }: Ctx) {
  const body = 'M72 88 Q100 80 128 88 Q136 92 134 104 L124 156 Q122 168 120 170 L80 170 Q78 168 76 156 L66 104 Q64 92 72 88 Z';
  const shadowLine = shade(L.outfit, -0.45);
  return (
    <G>
      <Path d={body} fill={u('outfit')} {...OL} />
      {/* Detalhes de cada roupa */}
      {lookId === 'mago' && (
        <G>
          <Path d="M90 86 L100 112 L110 86" fill={u('skin')} {...OL} />
          <Path d="M88 86 L100 116 L112 86" stroke={L.outfit2} strokeWidth={3} fill="none" />
          <Path d="M100 116 L100 168" stroke={L.outfit2} strokeWidth={3} />
        </G>
      )}
      {lookId === 'basico' && (
        <G>
          {/* Gola careca e dobras da camiseta */}
          <Path d="M89 86 Q100 97 111 86" stroke={shadowLine} strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <Path d="M86 132 Q92 138 98 134 M104 146 Q110 150 115 145" stroke={shadowLine} strokeWidth={1.2} fill="none" opacity={0.6} />
        </G>
      )}
      {lookId === 'guerreiro' && (
        <G>
          <Path d="M84 118 Q92 126 100 121 Q108 126 116 118" stroke={shadowLine} strokeWidth={1.5} fill="none" />
          <Path d="M92 134 L108 134 M93 145 L107 145" stroke={shadowLine} strokeWidth={1.2} />
          {!eq.armor && <Path d="M100 98 L112 110 L100 126 L88 110 Z" fill={u('gold')} {...OL} />}
        </G>
      )}
      {lookId === 'ninja' && (
        <G>
          <Path d="M74 96 L124 152 M126 96 L76 152" stroke="#141517" strokeWidth={5} />
          <Path d="M92 86 L100 98 L108 86" fill="#141517" />
        </G>
      )}
      {lookId === 'vampiro' && (
        <G>
          <Path d="M90 86 L100 130 L110 86 Z" fill="#f1f3f5" {...OL} />
          <Path d="M95 92 L100 104 L105 92 L100 96 Z" fill="#a61e4d" {...OL} strokeWidth={1} />
          <Path d="M88 86 L100 134 L96 168 M112 86 L100 134" stroke={INK} strokeWidth={1.5} fill="none" />
          <Circle cx={104} cy={146} r={1.6} fill="#ced4da" />
          <Circle cx={104} cy={156} r={1.6} fill="#ced4da" />
        </G>
      )}
      <TorsoArmor u={u} eq={eq} />
      {/* Cinto (a camiseta simples fica por fora da calça, sem cinto) */}
      {lookId !== 'basico' && (
        <G>
          <Rect x={77} y={157} width={46} height={9} rx={2} fill={lookId === 'ninja' ? L.outfit2 : '#5c3d1e'} {...OL} />
          <Rect x={95} y={156} width={10} height={11} rx={2} fill={u('gold')} {...OL} />
        </G>
      )}
    </G>
  );
}

export function TorsoArmor({ u, eq }: Pick<Ctx, 'u' | 'eq'>) {
  if (eq.armor === 'aco')
    return (
      <G>
        <Path d="M74 92 Q100 85 126 92 L122 150 Q100 159 78 150 Z" fill={u('steel')} {...OL} />
        <Path d="M100 88 L100 154" stroke="#868e96" strokeWidth={1.5} />
        <Path d="M80 126 Q100 134 120 126 M81 139 Q100 147 119 139" stroke="#495057" strokeWidth={1.5} fill="none" />
        <Path d="M82 100 Q90 96 96 100" stroke="#f8f9fa" strokeWidth={2} fill="none" strokeLinecap="round" />
        {[80, 120].map((x) => (
          <Circle key={x} cx={x} cy={98} r={1.6} fill="#495057" />
        ))}
      </G>
    );
  if (eq.armor === 'dragao')
    return (
      <G>
        <Path d="M74 92 Q100 85 126 92 L122 150 Q100 159 78 150 Z" fill={u('dragon')} {...OL} />
        {[100, 112, 124, 136].map((y, row) =>
          [84, 94, 104, 114].map((x) => (
            <Path key={`${x}-${y}`} d={`M${x + (row % 2) * 5 - 5} ${y} q5 7 10 0`} stroke="#1b5e20" strokeWidth={1.5} fill="none" />
          )),
        )}
        <Path d="M74 92 Q100 85 126 92" stroke={u('gold')} strokeWidth={3} fill="none" />
      </G>
    );
  if (eq.armor === 'manto')
    return (
      <G>
        <Path d="M74 87 Q100 100 126 87 Q118 98 100 102 Q82 98 74 87 Z" fill={shade('#6741d9', -0.2)} {...OL} />
        <Circle cx={84} cy={93} r={4} fill={u('gold')} {...OL} />
        <Circle cx={116} cy={93} r={4} fill={u('gold')} {...OL} />
        <Path d="M88 94 Q100 100 112 94" stroke={u('gold')} strokeWidth={1.5} fill="none" />
      </G>
    );
  return null;
}

/** Braço como um tubo com contorno: desenha o contorno largo e o tecido por cima. */
export function Arm({ L, u, lookId, side }: Ctx & { side: 'left' | 'right' }) {
  const d = side === 'left' ? 'M73 96 L63 138 L59 174' : 'M127 96 L137 138 L141 174';
  const cuffX = side === 'left' ? 59 : 141;
  if (lookId === 'basico') {
    // Camiseta de manga curta: braço à mostra, só o começo coberto pela manga.
    const sleeve = side === 'left' ? 'M73 96 L67.5 119' : 'M127 96 L132.5 119';
    return (
      <G>
        <Path d={d} stroke={INK} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d={d} stroke={u('skin')} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d={sleeve} stroke={INK} strokeWidth={19} strokeLinecap="butt" fill="none" />
        <Path d={sleeve} stroke={u('outfit')} strokeWidth={16} strokeLinecap="butt" fill="none" />
        {side === 'left' && <Fist cx={58} cy={185} fill={u('skin')} />}
      </G>
    );
  }
  return (
    <G>
      <Path d={d} stroke={INK} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d={d} stroke={u('outfit')} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d={d} stroke="rgba(255,255,255,0.18)" strokeWidth={3} strokeLinecap="round" fill="none" transform="translate(-3 0)" />
      {lookId === 'mago' ? (
        <Path d={`M${cuffX - 11} 170 L${cuffX + 11} 170 L${cuffX + 8} 180 L${cuffX - 8} 180 Z`} fill={u('outfit2')} {...OL} />
      ) : (
        <Rect x={cuffX - 8} y={170} width={16} height={7} rx={2} fill={shade(L.outfit, -0.3)} {...OL} />
      )}
      {side === 'left' && <Fist cx={58} cy={185} fill={u('skin')} />}
    </G>
  );
}

export function Fist({ cx, cy, fill }: { cx: number; cy: number; fill: string }) {
  return (
    <G>
      <Path
        d={`M${cx - 7} ${cy - 6} Q${cx - 9} ${cy + 2} ${cx - 6} ${cy + 8} Q${cx} ${cy + 12} ${cx + 6} ${cy + 8} Q${cx + 9} ${cy + 1} ${cx + 7} ${cy - 6} Q${cx} ${cy - 9} ${cx - 7} ${cy - 6} Z`}
        fill={fill}
        {...OL}
      />
      <Path
        d={`M${cx - 6} ${cy} L${cx + 6} ${cy} M${cx - 5} ${cy + 4} L${cx + 5} ${cy + 4}`}
        stroke="rgba(26,16,48,0.45)"
        strokeWidth={1}
      />
    </G>
  );
}

export function Pauldrons({ u, eq }: Ctx) {
  if (eq.armor === 'aco')
    return (
      <G>
        <Path d="M56 108 Q54 86 74 84 Q86 86 86 98 Q72 96 60 112 Z" fill={u('steel')} {...OL} />
        <Path d="M58 102 Q66 94 80 94" stroke="#495057" strokeWidth={1.2} fill="none" />
        <Path d="M144 108 Q146 86 126 84 Q114 86 114 98 Q128 96 140 112 Z" fill={u('steel')} {...OL} />
        <Path d="M142 102 Q134 94 120 94" stroke="#495057" strokeWidth={1.2} fill="none" />
      </G>
    );
  if (eq.armor === 'dragao')
    return (
      <G>
        <Path d="M54 110 Q54 88 76 84 Q86 88 86 98 Q70 98 58 114 Z" fill={u('dragon')} {...OL} />
        <Path d="M62 92 L52 72 L70 88 Z M70 88 L66 68 L78 86 Z" fill="#e9ecef" {...OL} strokeWidth={1} />
        <Path d="M146 110 Q146 88 124 84 Q114 88 114 98 Q130 98 142 114 Z" fill={u('dragon')} {...OL} />
        <Path d="M138 92 L148 72 L130 88 Z M130 88 L134 68 L122 86 Z" fill="#e9ecef" {...OL} strokeWidth={1} />
      </G>
    );
  return null;
}
