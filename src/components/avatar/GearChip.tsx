import { StyleSheet, Text, View } from 'react-native';

import { ItemArt } from '@/components/avatar/ItemArt';
import { C } from '@/constants/theme';
import type { Item } from '@/game/data';

/** Etiqueta de item equipado, com o mesmo desenho usado no herói. */
export function GearChip({ item }: { item: Item }) {
  return (
    <View style={s.chip}>
      <ItemArt id={item.id} size={20} />
      <Text style={s.text}>{item.name}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(13,7,32,0.7)',
    borderColor: C.line,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  text: { color: C.text, fontSize: 13 },
});
