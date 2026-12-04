import { useId } from 'react';
import Svg, { G } from 'react-native-svg';

import { itemById } from '@/game/data';
import { HeroAvatar } from './HeroAvatar';
import { Cape, Pauldrons, TorsoArmor } from './parts/Body';
import { Crown, Visor } from './parts/Head';
import { Weapon } from './parts/Weapon';
import { AvatarDefs, type Ctx, type Equip, LOOKS, type Look, type Palette } from './shared';

// Recorte de cada item no mesmo sistema de coordenadas do avatar; armas ficam inclinadas como um ícone.
export const ITEM_VIEW: Record<string, { box: string; rotate?: [deg: number, cx: number, cy: number] }> = {
  cajado: { box: '52 64 196 196', rotate: [40, 142, 170] },
  arco: { box: '58 93 170 170', rotate: [35, 147, 185] },
  espada: { box: '77 65 130 130', rotate: [40, 143, 130] },
  machado: { box: '75 99 166 166', rotate: [35, 152, 188] },
  manto: { box: '38 76 124 214' },
  aco: { box: '48 76 104 88' },
  dragao: { box: '46 62 108 102' },
  oculos: { box: '81 40 38 24' },
  coroa: { box: '80 11 40 33' },
};

/**
 * Desenho de um item da loja, igual ao que aparece no herói quando equipado.
 * Skins mostram o herói inteiro vestindo a skin (com a aparência do jogador).
 */
export function ItemArt({ id: itemId, size, look }: { id: string; size: number; look?: Look }) {
  const uid = 'i' + useId().replace(/[^A-Za-z0-9]/g, '');
  const slot = itemById(itemId)?.slot;
  if (slot === 'skin') return <HeroAvatar eq={{ weapon: null, armor: null, skin: itemId, acc: null }} look={look} size={size} />;

  const view = ITEM_VIEW[itemId];
  if (!slot || !view) return null;
  const L: Palette = { ...LOOKS.mago, hairStyle: 'curto' };
  const eq: Equip = { weapon: null, armor: null, skin: null, acc: null, [slot]: itemId };
  const ctx: Ctx = { L, u: (name) => `url(#${uid}${name})`, lookId: 'mago', eq, crown: false };
  const content =
    slot === 'weapon' ? (
      <Weapon {...ctx} />
    ) : slot === 'acc' ? (
      itemId === 'oculos' ? <Visor u={ctx.u} /> : <Crown u={ctx.u} />
    ) : itemId === 'manto' ? (
      <G>
        <Cape {...ctx} />
        <TorsoArmor u={ctx.u} eq={eq} />
      </G>
    ) : (
      <G>
        <TorsoArmor u={ctx.u} eq={eq} />
        <Pauldrons {...ctx} />
      </G>
    );

  return (
    <Svg width={size} height={size} viewBox={view.box}>
      <AvatarDefs id={(name) => uid + name} L={L} capeColor="#6741d9" />
      {view.rotate ? <G transform={`rotate(${view.rotate.join(' ')})`}>{content}</G> : content}
    </Svg>
  );
}
