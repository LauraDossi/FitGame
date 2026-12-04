import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui';
import { C } from '@/constants/theme';

/** Cartão de fim de luta: vitória ou derrota e os pontos de poder ganhos/perdidos. */
export function DuelResult({ won, points, opp, onBack, overlay }: { won: boolean; points: number; opp: string; onBack: () => void; overlay?: boolean }) {
  return (
    <View style={[s.wrap, overlay && StyleSheet.absoluteFill]}>
      <View style={s.card}>
        <Text style={{ fontSize: 44 }}>{won ? '🏆' : '💀'}</Text>
        <Text style={s.title}>{won ? 'Vitória!' : 'Derrota'}</Text>
        <Text style={s.text}>{won ? `Você venceu ${opp}.` : `${opp} venceu esta luta.`}</Text>
        <Text style={[s.points, { color: won ? '#69db7c' : '#ff6b6b' }]}>
          {won ? '+' : '−'}
          {points} de poder
        </Text>
        <Button label="Voltar às missões" onPress={onBack} style={{ alignSelf: 'stretch' }} />
      </View>
    </View>
  );
}

/** Tela simples com um aviso e o botão Voltar (duelo não encontrado, luta não começou...). */
export function DuelMessage({ text, onBack }: { text: string; onBack: () => void }) {
  return (
    <View style={[s.wrap, { flex: 1, backgroundColor: C.ink }]}>
      <View style={s.card}>
        <Text style={s.text}>{text}</Text>
        <Button label="Voltar" onPress={onBack} style={{ alignSelf: 'stretch' }} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 360, backgroundColor: C.panel, borderRadius: 24, borderWidth: 1, borderColor: C.line, padding: 18, alignItems: 'center', gap: 6 },
  title: { color: '#fff', fontSize: 30, fontWeight: '900' },
  text: { color: C.muted, fontSize: 15, textAlign: 'center' },
  points: { fontSize: 22, fontWeight: '900', marginBottom: 8 },
});
