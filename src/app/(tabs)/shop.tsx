import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ItemArt } from '@/components/avatar/ItemArt';
import { Button, Chip, Screen, Title, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { ITEMS, SHOP_CATS, SLOT_LABEL } from '@/game/data';
import { fmt, heroLook } from '@/game/logic';
import { useGame, useProfile } from '@/state/context';

export default function ShopScreen() {
  const p = useProfile();
  const { buy, equip } = useGame();
  const [cat, setCat] = useState(SHOP_CATS[0]);

  return (
    <Screen>
      <Title sub="Compre armas e itens para deixar seu herói único">Loja</Title>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {SHOP_CATS.map((c) => (
          <View key={c.id} style={{ flex: 1 }}>
            <Chip active={cat.id === c.id} onPress={() => setCat(c)}>
              {c.label}
            </Chip>
          </View>
        ))}
      </View>
      <View style={s.grid}>
        {ITEMS.filter((i) => cat.slots.includes(i.slot)).map((i) => {
          const own = p.owned.includes(i.id);
          const on = p.eq[i.slot] === i.id;
          return (
            <View key={i.id} style={[s.item, on && { borderColor: C.pri }]}>
              <View style={s.art}>
                <ItemArt id={i.id} size={i.slot === 'skin' ? 96 : 76} look={heroLook(p)} />
              </View>
              <Text style={[ui.h3, { fontSize: 14, textAlign: 'center' }]}>{i.name}</Text>
              <Text style={ui.tiny}>
                {SLOT_LABEL[i.slot]}
                {i.power ? ` · +${i.power} poder` : ''}
              </Text>
              {own ? (
                <Button
                  small
                  variant={on ? 'muted' : 'primary'}
                  label={on ? 'Equipado ✓' : 'Equipar'}
                  onPress={() => equip(i.id)}
                  style={s.btn}
                />
              ) : (
                <Button small variant="gold" label={`🪙 ${fmt(i.price)}`} onPress={() => buy(i.id)} style={s.btn} />
              )}
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  item: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: C.panel,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    gap: 3,
  },
  btn: { alignSelf: 'stretch', marginTop: 6 },
  art: { height: 100, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: 'rgba(109,40,217,0.18)' },
});
