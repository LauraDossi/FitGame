import { useId } from 'react';
import Svg, { Ellipse } from 'react-native-svg';

import { Arm, Cape, Fist, Legs, Pauldrons, Torso } from './parts/Body';
import { HairBack } from './parts/Hair';
import { Head } from './parts/Head';
import { Weapon } from './parts/Weapon';
import { AvatarDefs, type Ctx, DEFAULT_STYLE, type Equip, FACE_BOX, FULL_BOX, LOOKS, type Look, type LookId, type Palette } from './shared';

/**
 * Herói desenhado em SVG que muda conforme os itens equipados.
 * `variant="full"` mostra o corpo inteiro; `variant="face"` recorta só o rosto (foto de perfil).
 */
export function HeroAvatar({
  eq,
  size,
  variant = 'full',
  look,
}: {
  eq: Equip;
  size: number;
  variant?: 'full' | 'face';
  look?: Look;
}) {
  const lookId: LookId = eq.skin && eq.skin in LOOKS ? (eq.skin as LookId) : 'basico';
  const L: Palette = { ...LOOKS[lookId], hairStyle: DEFAULT_STYLE[lookId], ...look };
  const full = variant === 'full';
  // Vários avatares na mesma tela: cada um precisa de ids de degradê próprios.
  const uid = 'h' + useId().replace(/[^A-Za-z0-9]/g, '');
  const id = (name: string) => uid + name;
  const ctx: Ctx = { L, u: (name) => `url(#${uid}${name})`, lookId, eq, crown: eq.acc === 'coroa' };
  const capeColor = eq.armor === 'manto' ? '#6741d9' : L.cape;

  return (
    <Svg
      width={full ? (size * 200) / 300 : size}
      height={size}
      viewBox={full ? FULL_BOX : FACE_BOX}
      accessibilityLabel="Avatar do herói">
      <AvatarDefs id={id} L={L} capeColor={capeColor} />

      {full && <Ellipse cx={100} cy={289} rx={54} ry={7} fill="rgba(0,0,0,0.4)" />}

      <Cape {...ctx} />
      <HairBack {...ctx} />

      <Legs {...ctx} />
      <Torso {...ctx} />
      <Arm {...ctx} side="left" />
      <Pauldrons {...ctx} />
      <Head {...ctx} />
      <Arm {...ctx} side="right" />
      <Weapon {...ctx} />
      <Fist cx={142} cy={185} fill={ctx.u('skin')} />
    </Svg>
  );
}
