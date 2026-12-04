import { Circle, G, Path, Rect } from 'react-native-svg';

import { type Ctx, INK, OL } from '../shared';

/* Armas. */

export function Weapon({ eq, u }: Ctx) {
  switch (eq.weapon) {
    case 'cajado':
      return (
        <G>
          <Path d="M147 66 L137 288" stroke={INK} strokeWidth={7.5} strokeLinecap="round" />
          <Path d="M147 66 L137 288" stroke={u('wood')} strokeWidth={5} strokeLinecap="round" />
          <Path d="M141.5 127 l5 1.5 M141.2 132 l5 1.5 M140.9 137 l5 1.5" stroke="#5c3d1e" strokeWidth={1.4} />
          <Circle cx={148} cy={52} r={18} fill={u('glow')} />
          <Path d="M141 66 Q136 54 142 44 M155 66 Q160 54 154 44" stroke={u('wood')} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Circle cx={148} cy={52} r={8.5} fill={u('orb')} {...OL} strokeWidth={1} />
        </G>
      );
    case 'arco':
      return (
        <G>
          <Path d="M134 96 L134 272" stroke="#f1f3f5" strokeWidth={1} />
          <Path d="M134 96 Q170 128 146 185 Q170 242 134 272" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
          <Path d="M134 96 Q170 128 146 185 Q170 242 134 272" stroke={u('wood')} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <Path d="M134 96 q-4 -2 -4 -6 M134 272 q-4 2 -4 6" stroke={INK} strokeWidth={2} fill="none" />
          <Path d="M158 120 L168 110 M162 126 L174 120 M160 248 L170 258" stroke="#4dabf7" strokeWidth={1.8} strokeLinecap="round" />
        </G>
      );
    case 'espada':
      return (
        <G>
          <Path d="M137 140 Q130 100 140 62 Q138 92 146 118 Q152 92 146 62 Q158 100 150 140 Z" fill="#ff922b" opacity={0.35} />
          <Path d="M139 172 L139.5 72 L143 56 L146.5 72 L147 172 Z" fill={u('flame')} {...OL} />
          <Path d="M143 66 L143 168" stroke="rgba(255,255,255,0.55)" strokeWidth={1.2} />
          <Path d="M127 171 Q143 166 159 171 L159 177 Q143 173 127 177 Z" fill={u('gold')} {...OL} />
          <Rect x={139.5} y={177} width={7} height={22} rx={2} fill="#5c3d1e" {...OL} strokeWidth={1} />
          <Circle cx={143} cy={202} r={4} fill={u('gold')} {...OL} strokeWidth={1} />
        </G>
      );
    case 'machado':
      return (
        <G>
          <Path d="M150 92 L136 286" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <Path d="M150 92 L136 286" stroke={u('wood')} strokeWidth={5.5} strokeLinecap="round" />
          <Path d="M150 94 Q176 78 186 106 Q182 128 152 122 Z" fill={u('steel')} {...OL} />
          <Path d="M178 88 Q188 104 182 124" stroke="#f8f9fa" strokeWidth={2} fill="none" strokeLinecap="round" />
          <Path d="M148 98 L130 104 L148 112 Z" fill={u('steel')} {...OL} />
          <Path d="M146 116 l8 2 M145 122 l8 2" stroke="#5c3d1e" strokeWidth={1.5} />
        </G>
      );
    default:
      return null;
  }
}
