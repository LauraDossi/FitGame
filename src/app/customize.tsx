import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { ItemArt } from '@/components/avatar/ItemArt';
import { Swatches } from '@/components/avatar/Swatches';
import { Button, Empty, Screen, styles as ui } from '@/components/ui';
import { Grid } from '@/components/ui/Grid';
import { C } from '@/constants/theme';
import { EYE_COLORS, HAIR_COLORS, HAIR_STYLES, ITEMS, SKIN_TONES, type Item } from '@/game/data';
import { heroLook } from '@/game/logic';
import type { Appearance, Slot } from '@/game/types';
import { useGame, useProfile } from '@/state/context';

const DEFAULT: Appearance = { hairStyle: null, hair: null, skin: null, eyes: null };
const SLOT_ORDER: Slot[] = ['weapon', 'armor', 'skin', 'acc'];
const SLOT_PLURAL: Record<Slot, string> = { weapon: 'Armas', armor: 'Armaduras', skin: 'Skins', acc: 'Acessórios' };

const TABS = [
  { id: 'itens', icon: '🎒', label: 'Itens' },
  { id: 'cabelo', icon: '💇', label: 'Cabelo' },
  { id: 'pele', icon: '🎨', label: 'Pele' },
  { id: 'olhos', icon: '👁️', label: 'Olhos' },
] as const;
type TabId = (typeof TABS)[number]['id'];

export default function CustomizeScreen() {
  const p = useProfile();
  const { saveHero } = useGame();
  const router = useRouter();
  const [tab, setTab] = useState<TabId>('itens');
  const [a, setA] = useState<Appearance>(p.appearance ?? DEFAULT);
  const [eq, setEq] = useState(p.eq);
  const set = <K extends keyof Appearance>(key: K, value: Appearance[K]) => setA((prev) => ({ ...prev, [key]: value }));
  const toggleItem = (item: Item) => setEq((prev) => ({ ...prev, [item.slot]: prev[item.slot] === item.id ? null : item.id }));

  const look = heroLook({ ...p, appearance: a });
  const owned = ITEMS.filter((i) => p.owned.includes(i.id));
  // Miniaturas dos penteados: sem chapéu/capuz/coroa, para o cabelo aparecer.
  const thumbEq = { ...eq, skin: null, acc: null };
  const hairNote =
    eq.skin === 'ninja'
      ? 'O capuz do ninja esconde o cabelo. Desequipe a Skin Ninja (em Itens) para ver o penteado.'
      : eq.skin === 'mago' && eq.acc !== 'coroa'
        ? 'O chapéu de mago mostra só as laterais do cabelo, e a barba usa a cor do cabelo.'
        : null;

  return (
    <Screen>
      <LinearGradient colors={['rgba(109,40,217,0.35)', C.panel]} style={s.preview}>
        <View style={s.glow} />
        <HeroAvatar eq={eq} look={look} size={230} />
        {/* Rosto ampliado para ver olhos, pele e cabelo de perto */}
        <View style={s.faceBubble}>
          <HeroAvatar eq={eq} look={look} variant="face" size={78} />
        </View>
      </LinearGradient>

      <View style={s.tabs}>
        {TABS.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTab(t.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t.id }}
            style={[s.tab, tab === t.id && s.tabOn]}>
            <Text style={{ fontSize: 18 }}>{t.icon}</Text>
            <Text style={[s.tabText, tab === t.id && { color: '#fff' }]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={s.panel}>
        {tab === 'itens' && (
          <>
            <Text style={ui.small}>Toque para equipar ou desequipar. A skin define sua classe e seus golpes na arena (sem skin = Aprendiz, de roupa simples).</Text>
            {owned.length === 0 && <Empty>Você ainda não tem itens.</Empty>}
            {SLOT_ORDER.map((slot) => {
              const items = owned.filter((i) => i.slot === slot);
              if (!items.length) return null;
              return (
                <View key={slot} style={{ gap: 8 }}>
                  <Text style={ui.section}>{SLOT_PLURAL[slot]}</Text>
                  <Grid>
                    {items.map((i) => {
                      const on = eq[i.slot] === i.id;
                      return (
                        <Pressable
                          key={i.id}
                          onPress={() => toggleItem(i)}
                          accessibilityLabel={`${on ? 'Desequipar' : 'Equipar'} ${i.name}`}
                          accessibilityState={{ selected: on }}
                          style={[s.tile, on && s.selected]}>
                          <View style={s.itemArt}>
                            <ItemArt id={i.id} size={i.slot === 'skin' ? 66 : 56} look={look} />
                          </View>
                          <Text style={[s.tileName, on && { color: C.text }]} numberOfLines={2}>
                            {i.name}
                          </Text>
                          <Text style={[ui.tiny, { color: on ? C.soft : C.faint, fontWeight: '700' }]}>
                            {on ? 'Equipado ✓' : 'Equipar'}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </Grid>
                </View>
              );
            })}
            <Button small variant="ghost" label="🛒 Comprar mais itens na Loja" onPress={() => router.navigate('/shop')} />
          </>
        )}

        {tab === 'cabelo' && (
          <>
            {hairNote && <Text style={ui.small}>{hairNote}</Text>}
            <Text style={ui.section}>Estilo</Text>
            <Grid>
              {[{ id: null, label: 'Padrão' } as const, ...HAIR_STYLES].map((h) => {
                const on = a.hairStyle === h.id;
                return (
                  <Pressable
                    key={h.label}
                    onPress={() => set('hairStyle', h.id)}
                    accessibilityLabel={`Cabelo ${h.label}`}
                    accessibilityState={{ selected: on }}
                    style={[s.tile, on && s.selected]}>
                    <View style={s.thumb}>
                      <HeroAvatar
                        eq={h.id ? thumbEq : eq}
                        look={h.id ? { ...look, hairStyle: h.id } : heroLook({ ...p, appearance: { ...a, hairStyle: null } })}
                        variant="face"
                        size={56}
                      />
                    </View>
                    <Text style={[s.tileName, on && { color: C.text }]}>{h.label}</Text>
                  </Pressable>
                );
              })}
            </Grid>
            <Text style={ui.section}>Cor</Text>
            <Swatches value={a.hair} options={HAIR_COLORS} onChange={(c) => set('hair', c)} />
          </>
        )}

        {tab === 'pele' && (
          <>
            <Text style={ui.section}>Tom de pele</Text>
            <Swatches value={a.skin} options={SKIN_TONES} onChange={(c) => set('skin', c)} />
          </>
        )}

        {tab === 'olhos' && (
          <>
            <Text style={ui.section}>Cor dos olhos</Text>
            <Swatches value={a.eyes} options={EYE_COLORS} eye onChange={(c) => set('eyes', c)} />
          </>
        )}
      </View>

      <View style={[ui.row, { gap: 10 }]}>
        <Button variant="muted" label="Restaurar padrão" onPress={() => setA(DEFAULT)} style={{ flex: 1 }} />
        <Button
          label="Salvar"
          onPress={() => {
            saveHero(a, eq);
            router.back();
          }}
          style={{ flex: 1 }}
        />
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  preview: { borderRadius: 24, borderWidth: 1, borderColor: C.line, paddingVertical: 12, alignItems: 'center', overflow: 'hidden' },
  glow: { position: 'absolute', top: 30, width: 190, height: 190, borderRadius: 95, backgroundColor: 'rgba(139,92,246,0.18)' },
  faceBubble: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2,
    borderColor: C.soft,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(109,40,217,0.45)',
  },
  tabs: { flexDirection: 'row', gap: 6, backgroundColor: C.panel, padding: 4, borderRadius: 16, borderWidth: 1, borderColor: C.line },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 12, gap: 2 },
  tabOn: { backgroundColor: C.pri },
  tabText: { color: C.muted, fontSize: 13, fontWeight: '700' },
  panel: { gap: 12, backgroundColor: C.panel, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 14 },
  selected: { borderColor: C.soft, borderWidth: 3 },
  tile: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.ink,
  },
  tileName: { color: C.muted, fontSize: 13, textAlign: 'center' },
  itemArt: { width: 72, height: 70, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: 'rgba(109,40,217,0.18)' },
  thumb: { width: 56, height: 56, borderRadius: 28, overflow: 'hidden', backgroundColor: 'rgba(109,40,217,0.35)' },
});
