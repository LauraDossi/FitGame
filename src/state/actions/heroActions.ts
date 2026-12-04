import { itemById } from '@/game/data';
import { fmt } from '@/game/logic';
import type { Appearance, Profile } from '@/game/types';
import { haptic } from '@/lib/haptics';
import type { ActionCtx } from './types';

/** Loja e personalização do herói. */
export const heroActions = ({ current, update, toast }: ActionCtx) => ({
  buy(itemId: string) {
    const i = itemById(itemId)!;
    const p = current();
    if (p.coins < i.price) {
      haptic('error');
      return toast(`Faltam ${fmt(i.price - p.coins)} moedas para comprar ${i.name}.`);
    }
    update((p) => ({ ...p, coins: p.coins - i.price, owned: [...p.owned, i.id], eq: { ...p.eq, [i.slot]: i.id } }));
    haptic('success');
    toast(`${i.name} comprado e equipado!`);
  },

  /** Equipa o item, ou desequipa se já estava equipado. */
  equip(itemId: string) {
    const i = itemById(itemId)!;
    update((p) => ({ ...p, eq: { ...p.eq, [i.slot]: p.eq[i.slot] === i.id ? null : i.id } }));
    haptic();
  },

  /** Salva aparência e equipamento escolhidos na tela de personalização. */
  saveHero(a: Appearance, eq: Profile['eq']) {
    update((p) => {
      // Só aceita itens que o jogador realmente tem.
      const valid = (id: string | null) => (id === null || p.owned.includes(id) ? id : null);
      return {
        ...p,
        appearance: a,
        eq: { weapon: valid(eq.weapon), armor: valid(eq.armor), skin: valid(eq.skin), acc: valid(eq.acc) },
      };
    });
    haptic('success');
    toast('Herói salvo!');
  },
});
