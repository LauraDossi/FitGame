import { StyleSheet, Text, TextInput, View } from 'react-native';

import { styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';

/** Campo numérico com título, usado no editor de rotina. Guarda o texto; só deixa digitar números. */
export function LabeledNumberField({ label, value, onChange, decimal }: { label: string; value: string; onChange: (t: string) => void; decimal?: boolean }) {
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Text style={ui.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={(t) => onChange(t.replace(decimal ? /[^\d.,]/g : /\D/g, ''))}
        keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
        accessibilityLabel={label}
        selectTextOnFocus
        style={s.num}
      />
    </View>
  );
}

const s = StyleSheet.create({
  num: {
    backgroundColor: C.ink,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    textAlign: 'center',
    color: C.text,
    fontWeight: '700',
    fontSize: 16,
  },
});
