import { Pressable, StyleSheet, Text, View } from 'react-native';

import { styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';

/** Bolinhas de cor para escolher pele, cabelo ou olhos (`eye` desenha uma íris). null = cor padrão da skin. */
export function Swatches({
  value,
  options,
  eye,
  onChange,
}: {
  value: string | null;
  options: string[];
  eye?: boolean;
  onChange: (color: string | null) => void;
}) {
  return (
    <View style={s.swatches}>
      <Pressable
        onPress={() => onChange(null)}
        accessibilityState={{ selected: value === null }}
        style={[s.defaultChip, value === null && s.selected]}>
        <Text style={[ui.tiny, { color: value === null ? C.text : C.muted, fontWeight: '700' }]}>Padrão</Text>
      </Pressable>
      {options.map((color) => (
        <Pressable
          key={color}
          onPress={() => onChange(color)}
          accessibilityLabel={`Cor ${color}`}
          accessibilityState={{ selected: value === color }}
          hitSlop={4}
          style={[s.swatch, { backgroundColor: eye ? '#fff' : color }, value === color && s.selected]}>
          {eye && (
            <View style={[s.iris, { backgroundColor: color }]}>
              <View style={s.pupil} />
            </View>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' },
  swatch: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  selected: { borderColor: C.soft, borderWidth: 3 },
  iris: { width: 19, height: 19, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  pupil: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#111' },
  defaultChip: {
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.ink,
    justifyContent: 'center',
  },
});
