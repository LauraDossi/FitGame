import { useId, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

import type { MapId } from '@/game/types';

/**
 * Cenário de cada mapa, desenhado para a tela deitada (viewBox 800×400).
 * O chão começa em y≈250; os lutadores ficam de pé por volta de y 330.
 * Em caixas de outro formato a imagem é cortada para preencher.
 */
export function ArenaBackground({ map, style }: { map: MapId; style?: StyleProp<ViewStyle> }) {
  const uid = 'a' + useId().replace(/[^A-Za-z0-9]/g, '');
  const u = (n: string) => `url(#${uid}${n})`;
  const id = (n: string) => uid + n;

  return (
    <Svg width="100%" height="100%" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" style={style}>
      <Defs>
        <RadialGradient id={id('vignette')} cx="0.5" cy="0.5" r="0.75">
          <Stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000" stopOpacity="0.65" />
        </RadialGradient>
        <RadialGradient id={id('glowWarm')} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#ffd27a" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#ff9f1c" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id={id('glowCool')} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#e6fcf5" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#96f2d7" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={id('fog')} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#fff" stopOpacity="0" />
          <Stop offset="0.5" stopColor="#fff" stopOpacity="0.14" />
          <Stop offset="1" stopColor="#fff" stopOpacity="0" />
        </LinearGradient>
        <LinearGradient id={id('beam')} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <Stop offset="1" stopColor="#fff" stopOpacity="0" />
        </LinearGradient>
        {map === 'castelo' && (
          <>
            <Lin id={id('sky')} stops={['#05021a', '#24104f', '#5b2a86']} />
            <Lin id={id('stone')} stops={['#5c5470', '#2c2738', '#17141f']} />
            <Lin id={id('wall')} stops={['#3d3550', '#211c2e']} />
            <RadialGradient id={id('moon')} cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#fffbe6" stopOpacity="0.55" />
              <Stop offset="1" stopColor="#c5b3ff" stopOpacity="0" />
            </RadialGradient>
          </>
        )}
        {map === 'praia' && (
          <>
            <Lin id={id('sky')} stops={['#2a1b5c', '#c2417a', '#ff8a5b', '#ffc970']} />
            <Lin id={id('sea')} stops={['#6b3f8f', '#2f5d9b', '#164b7a']} />
            <Lin id={id('sand')} stops={['#f7d59a', '#e3a965', '#b97c45']} />
            <RadialGradient id={id('sun')} cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#fff3b0" stopOpacity="1" />
              <Stop offset="0.35" stopColor="#ffd166" stopOpacity="0.9" />
              <Stop offset="1" stopColor="#ff7b54" stopOpacity="0" />
            </RadialGradient>
          </>
        )}
        {map === 'floresta' && (
          <>
            <Lin id={id('sky')} stops={['#0b2a22', '#1d5a3c', '#7fb069']} />
            <Lin id={id('grass')} stops={['#4f7f2a', '#2b5218', '#14290b']} />
            <Lin id={id('path')} stops={['#8a6a43', '#5e4528']} />
            <RadialGradient id={id('mush')} cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#66d9e8" stopOpacity="0.8" />
              <Stop offset="1" stopColor="#66d9e8" stopOpacity="0" />
            </RadialGradient>
          </>
        )}
        {map === 'academia' && (
          <>
            <Lin id={id('wall')} stops={['#141824', '#232a3d', '#2c3550']} />
            <Lin id={id('floor')} stops={['#2a2f3d', '#11141c']} />
            <Lin id={id('mat')} stops={['#7c3aed', '#4c1d95']} />
            <Lin id={id('chrome')} stops={['#f1f3f5', '#868e96', '#495057']} horizontal />
          </>
        )}
      </Defs>

      {map === 'castelo' && <Castle u={u} />}
      {map === 'praia' && <Beach u={u} />}
      {map === 'floresta' && <Forest u={u} />}
      {map === 'academia' && <Gym u={u} />}
      <Rect width={800} height={400} fill={u('vignette')} />
    </Svg>
  );
}

function Lin({ id, stops, horizontal }: { id: string; stops: string[]; horizontal?: boolean }) {
  return (
    <LinearGradient id={id} x1="0" y1="0" x2={horizontal ? '1' : '0'} y2={horizontal ? '0' : '1'}>
      {stops.map((c, i) => (
        <Stop key={c + i} offset={String(i / (stops.length - 1))} stopColor={c} />
      ))}
    </LinearGradient>
  );
}

type P = { u: (n: string) => string };

/** Linhas de chão em perspectiva, convergindo para o centro do horizonte. */
function Perspective({ top, color, opacity, rows = [280, 310, 350] }: { top: number; color: string; opacity: number; rows?: number[] }) {
  const lines: ReactNode[] = [];
  for (let x = -400; x <= 1200; x += 100)
    lines.push(<Path key={`v${x}`} d={`M${400 + (x - 400) * 0.25} ${top} L${x} 400`} stroke={color} strokeWidth={2} opacity={opacity} />);
  rows.forEach((y) => lines.push(<Path key={`h${y}`} d={`M0 ${y} L800 ${y}`} stroke={color} strokeWidth={2} opacity={opacity} />));
  return <G>{lines}</G>;
}

function Castle({ u }: P) {
  const stars = [
    [40, 30], [120, 70], [180, 22], [260, 55], [330, 18], [470, 40], [520, 85], [580, 25], [700, 60], [760, 20], [90, 120], [740, 130],
  ];
  const tower = (x: number, w: number, top: number) => (
    <G key={x}>
      <Rect x={x} y={top} width={w} height={250 - top} fill={u('wall')} />
      <Path d={`M${x - 6} ${top} L${x + w / 2} ${top - w * 0.9} L${x + w + 6} ${top} Z`} fill="#7a1f3d" />
      <Rect x={x + w / 2 - 5} y={top + 20} width={10} height={16} rx={5} fill="#ffcf6b" opacity={0.85} />
    </G>
  );
  const torch = (x: number) => (
    <G key={x}>
      <Circle cx={x} cy={205} r={46} fill={u('glowWarm')} opacity={0.75} />
      <Rect x={x - 4} y={210} width={8} height={60} fill="#3b2a1a" />
      <Path d={`M${x - 9} 212 Q${x} 186 ${x + 9} 212 Z`} fill="#ff922b" />
      <Path d={`M${x - 4} 210 Q${x} 196 ${x + 4} 210 Z`} fill="#ffe066" />
    </G>
  );
  return (
    <G>
      <Rect width={800} height={400} fill={u('sky')} />
      {stars.map(([x, y]) => (
        <Circle key={`${x}-${y}`} cx={x} cy={y} r={x % 3 === 0 ? 1.8 : 1.1} fill="#fff" opacity={0.85} />
      ))}
      <Circle cx={650} cy={70} r={80} fill={u('moon')} />
      <Circle cx={650} cy={70} r={30} fill="#fffbe6" />
      <Circle cx={640} cy={62} r={6} fill="#e9e3c9" />
      <Circle cx={660} cy={80} r={4} fill="#e9e3c9" />
      <Path d="M0 210 L90 150 L170 200 L260 140 L360 205 L460 150 L560 210 L660 160 L800 215 L800 250 L0 250 Z" fill="#1a1033" />
      {/* Castelo ao fundo */}
      <Path d="M150 250 L150 190 L170 190 L170 178 L190 178 L190 190 L210 190 L210 178 L230 178 L230 190 L250 190 L250 250 Z M550 250 L550 190 L570 190 L570 178 L590 178 L590 190 L610 190 L610 178 L630 178 L630 190 L650 190 L650 250 Z" fill="#2a2340" />
      {tower(250, 50, 120)}
      {tower(500, 50, 120)}
      <Rect x={300} y={140} width={200} height={110} fill={u('wall')} />
      <Path d="M290 140 L400 70 L510 140 Z" fill="#8f2346" />
      <Path d="M372 250 L372 200 Q400 168 428 200 L428 250 Z" fill="#0d0a14" />
      {[330, 455].map((x) => (
        <G key={x}>
          <Rect x={x} y={165} width={14} height={22} rx={7} fill="#ffcf6b" opacity={0.9} />
          <Circle cx={x + 7} cy={176} r={18} fill={u('glowWarm')} opacity={0.4} />
        </G>
      ))}
      {/* Estandartes */}
      {[318, 466].map((x) => (
        <G key={x}>
          <Path d={`M${x} 150 L${x + 18} 150 L${x + 18} 192 L${x + 9} 184 L${x} 192 Z`} fill="#6741d9" />
          <Circle cx={x + 9} cy={166} r={4} fill="#fcc419" />
        </G>
      ))}
      <Path d="M400 70 L400 42 L424 50 L400 58" stroke="#c9c2d6" strokeWidth={2} fill="#e03131" />
      <Rect y={232} width={800} height={36} fill={u('fog')} />
      {/* Pátio de pedra */}
      <Rect y={250} width={800} height={150} fill={u('stone')} />
      <Perspective top={250} color="#0d0a14" opacity={0.45} />
      <Path d="M0 250 L800 250" stroke="#8a80a3" strokeWidth={2} opacity={0.6} />
      {torch(70)}
      {torch(730)}
    </G>
  );
}

function Beach({ u }: P) {
  const palm = (x: number, flip: number) => (
    <G key={x} transform={`translate(${x} 0) scale(${flip} 1)`}>
      <Path d="M0 400 Q-6 300 26 210" stroke="#2b1a2f" strokeWidth={14} fill="none" strokeLinecap="round" />
      {[[-70, 200], [-40, 170], [20, 160], [80, 185], [90, 225], [-60, 240]].map(([dx, dy], i) => (
        <Path key={i} d={`M26 210 Q${26 + dx * 0.5} ${dy - 20} ${26 + dx} ${dy}`} stroke="#2b1a2f" strokeWidth={9} fill="none" strokeLinecap="round" />
      ))}
      <Circle cx={22} cy={216} r={6} fill="#2b1a2f" />
      <Circle cx={32} cy={218} r={6} fill="#2b1a2f" />
    </G>
  );
  return (
    <G>
      <Rect width={800} height={400} fill={u('sky')} />
      <Circle cx={400} cy={205} r={150} fill={u('sun')} />
      <Circle cx={400} cy={205} r={46} fill="#fff3b0" />
      {[[150, 70, 70], [610, 55, 90], [520, 110, 50], [230, 125, 45]].map(([x, y, w]) => (
        <G key={x} opacity={0.75}>
          <Ellipse cx={x} cy={y} rx={w} ry={10} fill="#ffd1dc" />
          <Ellipse cx={x + w * 0.35} cy={y - 7} rx={w * 0.5} ry={10} fill="#ffe3e3" />
        </G>
      ))}
      {[[270, 90], [300, 80], [560, 140]].map(([x, y]) => (
        <Path key={x} d={`M${x} ${y} q6 -6 12 0 q6 -6 12 0`} stroke="#2a1b5c" strokeWidth={2} fill="none" />
      ))}
      {/* Mar com o reflexo do sol */}
      <Rect y={205} width={800} height={75} fill={u('sea')} />
      {[214, 226, 240, 256, 270].map((y, i) => (
        <Rect key={y} x={400 - (30 + i * 18)} y={y} width={(30 + i * 18) * 2} height={3} rx={1.5} fill="#ffd166" opacity={0.75 - i * 0.1} />
      ))}
      {[222, 248, 266].map((y) => (
        <Path key={y} d={`M0 ${y} q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0`} stroke="#a5d8ff" strokeWidth={1.5} fill="none" opacity={0.35} />
      ))}
      {/* Areia */}
      <Path d="M0 282 Q200 270 400 280 T800 276 L800 400 L0 400 Z" fill={u('sand')} />
      <Path d="M0 282 Q200 270 400 280 T800 276" stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} />
      {[[120, 330], [260, 360], [520, 345], [650, 375], [380, 385], [700, 320]].map(([x, y]) => (
        <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} fill="#9c6b3c" opacity={0.6} />
      ))}
      <Path d="M180 372 l6 -12 l6 12 l-12 -7 l12 0 Z" fill="#ff8787" />
      <Ellipse cx={620} cy={352} rx={10} ry={6} fill="#fff0f6" />
      {palm(40, 1)}
      {palm(760, -1)}
    </G>
  );
}

function Forest({ u }: P) {
  const pine = (x: number, base: number, h: number, color: string) => (
    <Path
      key={`${x}-${base}`}
      d={`M${x} ${base - h} L${x - h * 0.22} ${base - h * 0.55} L${x - h * 0.12} ${base - h * 0.55} L${x - h * 0.3} ${base - h * 0.15} L${x - h * 0.04} ${base - h * 0.15} L${x - h * 0.04} ${base} L${x + h * 0.04} ${base} L${x + h * 0.04} ${base - h * 0.15} L${x + h * 0.3} ${base - h * 0.15} L${x + h * 0.12} ${base - h * 0.55} L${x + h * 0.22} ${base - h * 0.55} Z`}
      fill={color}
    />
  );
  return (
    <G>
      <Rect width={800} height={400} fill={u('sky')} />
      {/* Raios de luz */}
      {[[260, 40], [380, 60], [520, 30]].map(([x, w]) => (
        <Polygon key={x} points={`${x},0 ${x + w},0 ${x + w + 140},260 ${x + 60},260`} fill={u('beam')} />
      ))}
      {Array.from({ length: 12 }, (_, i) => pine(i * 72 + 10, 230, 150, '#24563a'))}
      <Rect y={170} width={800} height={70} fill={u('fog')} />
      {Array.from({ length: 10 }, (_, i) => pine(i * 90 - 20, 255, 190, '#173d29'))}
      <Rect y={205} width={800} height={60} fill={u('fog')} />
      {/* Chão */}
      <Rect y={250} width={800} height={150} fill={u('grass')} />
      <Path d="M330 250 L470 250 L640 400 L160 400 Z" fill={u('path')} opacity={0.75} />
      {[[60, 300], [140, 360], [700, 310], [600, 370], [250, 330], [560, 290]].map(([x, y]) => (
        <Path key={`${x}-${y}`} d={`M${x} ${y} l5 -16 l5 16 l5 -12 l5 12`} stroke="#6fa83a" strokeWidth={2} fill="none" />
      ))}
      {/* Troncos grandes nas bordas */}
      <Path d="M0 0 L46 0 Q40 200 58 400 L0 400 Z" fill="#1f140b" />
      <Path d="M800 0 L752 0 Q760 200 740 400 L800 400 Z" fill="#1f140b" />
      <Path d="M46 0 Q40 200 58 400" stroke="#3a2614" strokeWidth={4} fill="none" />
      {/* Cogumelos que brilham */}
      {[[110, 330, 1], [690, 345, 0.8], [640, 300, 0.6]].map(([x, y, sc]) => (
        <G key={x}>
          <Circle cx={x} cy={y} r={30 * sc} fill={u('mush')} />
          <Rect x={x - 4 * sc} y={y} width={8 * sc} height={16 * sc} rx={3} fill="#e6fcf5" />
          <Path d={`M${x - 16 * sc} ${y + 2} Q${x} ${y - 20 * sc} ${x + 16 * sc} ${y + 2} Z`} fill="#22b8cf" />
          <Circle cx={x - 5 * sc} cy={y - 6 * sc} r={2.5 * sc} fill="#e3fafc" />
        </G>
      ))}
      {/* Vaga-lumes */}
      {[[200, 150], [300, 200], [470, 120], [560, 190], [650, 140], [380, 230], [120, 210], [720, 220]].map(([x, y]) => (
        <G key={`${x}-${y}`}>
          <Circle cx={x} cy={y} r={10} fill={u('glowCool')} opacity={0.6} />
          <Circle cx={x} cy={y} r={2.2} fill="#f4fce3" />
        </G>
      ))}
    </G>
  );
}

function Gym({ u }: P) {
  const plate = (x: number, y: number, r: number) => (
    <G key={`${x}-${y}`}>
      <Circle cx={x} cy={y} r={r} fill="#111" stroke="#495057" strokeWidth={3} />
      <Circle cx={x} cy={y} r={r * 0.25} fill="#868e96" />
    </G>
  );
  return (
    <G>
      <Rect width={800} height={400} fill={u('wall')} />
      {/* Tijolos */}
      {Array.from({ length: 7 }, (_, row) =>
        Array.from({ length: 14 }, (_, col) => (
          <Rect
            key={`${row}-${col}`}
            x={col * 60 - (row % 2) * 30}
            y={70 + row * 26}
            width={58}
            height={24}
            fill="none"
            stroke="#3b4562"
            strokeWidth={1}
            opacity={0.35}
          />
        )),
      )}
      {/* Faixa da arena */}
      <Rect x={270} y={96} width={260} height={40} rx={8} fill="#7c3aed" />
      <Rect x={276} y={102} width={248} height={28} rx={6} fill="none" stroke="#e5dbff" strokeWidth={1.5} opacity={0.6} />
      <SvgText x={400} y={123} fill="#fff" fontSize={20} fontWeight="900" textAnchor="middle" letterSpacing={4}>
        FITGAME ARENA
      </SvgText>
      {/* Holofotes */}
      {[160, 400, 640].map((x) => (
        <G key={x}>
          <Polygon points={`${x - 14},0 ${x + 14},0 ${x + 150},400 ${x - 150},400`} fill={u('beam')} opacity={0.55} />
          <Rect x={x - 22} y={0} width={44} height={14} rx={4} fill="#343a40" />
          <Ellipse cx={x} cy={14} rx={16} ry={4} fill="#fff9db" />
        </G>
      ))}
      {/* Rack de agachamento com barra */}
      <Rect x={262} y={150} width={8} height={100} fill="#868e96" />
      <Rect x={352} y={150} width={8} height={100} fill="#868e96" />
      <Rect x={250} y={186} width={122} height={5} rx={2.5} fill={u('chrome')} />
      {plate(262, 188, 20)}
      {plate(360, 188, 20)}
      {/* Saco de pancada */}
      <Path d="M480 140 L480 160" stroke="#adb5bd" strokeWidth={3} />
      <Rect x={462} y={160} width={36} height={86} rx={15} fill="#c92a2a" />
      <Rect x={462} y={176} width={36} height={5} fill="#a51d24" />
      <Rect x={462} y={228} width={36} height={5} fill="#a51d24" />
      <Path d="M469 168 Q472 200 469 238" stroke="#ff8787" strokeWidth={3} fill="none" opacity={0.5} />
      {/* Halteres */}
      <Rect x={520} y={238} width={90} height={8} fill="#495057" />
      {[532, 560, 588].map((x) => (
        <G key={x}>
          <Rect x={x - 9} y={228} width={18} height={4} fill="#ced4da" />
          <Rect x={x - 12} y={223} width={5} height={14} rx={2} fill="#212529" />
          <Rect x={x + 7} y={223} width={5} height={14} rx={2} fill="#212529" />
        </G>
      ))}
      {/* Piso e tatame central */}
      <Rect y={250} width={800} height={150} fill={u('floor')} />
      <Perspective top={250} color="#000" opacity={0.35} rows={[275, 305, 345]} />
      <Ellipse cx={400} cy={335} rx={300} ry={58} fill={u('mat')} opacity={0.9} />
      <Ellipse cx={400} cy={335} rx={286} ry={52} fill="none" stroke="#e5dbff" strokeWidth={2} opacity={0.5} />
      <Ellipse cx={400} cy={335} rx={60} ry={14} fill="none" stroke="#fcc419" strokeWidth={3} opacity={0.8} />
      <Ellipse cx={330} cy={318} rx={120} ry={8} fill="#fff" opacity={0.08} />
      <Path d="M0 250 L800 250" stroke="#7c3aed" strokeWidth={3} opacity={0.6} />
    </G>
  );
}
