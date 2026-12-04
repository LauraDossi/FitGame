import { StyleSheet, Text, View } from 'react-native';

import { C } from '@/constants/theme';

/** Aviso flutuante na parte de baixo da tela. `id` muda a cada aviso novo. */
export function Toast({ id, text }: { id: number; text: string }) {
  return (
    <View pointerEvents="none" style={s.wrap}>
      <View key={id} style={s.toast}>
        <Text style={s.text}>{text}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, bottom: 110, alignItems: 'center' },
  toast: {
    backgroundColor: C.pri,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: 420,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  text: { color: '#fff', fontWeight: '600', textAlign: 'center', fontSize: 16 },
});
