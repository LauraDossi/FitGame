import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Card, Empty, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { fmt } from '@/game/logic';
import type { Stats, WorkoutLog } from '@/game/types';

function when(t: number) {
  const d = new Date(t);
  const hm = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const today = new Date();
  const yesterday = new Date(Date.now() - 864e5);
  if (d.toDateString() === today.toDateString()) return `Hoje, ${hm}`;
  if (d.toDateString() === yesterday.toDateString()) return `Ontem, ${hm}`;
  return `${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}, ${hm}`;
}

/** Lista de treinos com detalhes que abrem ao tocar. */
export function WorkoutHistory({ logs, empty }: { logs: WorkoutLog[]; empty: string }) {
  const [open, setOpen] = useState<string | null>(null);
  if (!logs.length) return <Empty>{empty}</Empty>;
  return logs.map((h) => (
    <Card key={h.id} style={{ gap: 8 }}>
      <View style={[ui.row, { justifyContent: 'space-between', gap: 8 }]}>
        <View style={{ flex: 1 }}>
          <Text style={[ui.h3, { fontSize: 14 }]}>{h.title}</Text>
          <Text style={ui.tiny}>
            {when(h.finishedAt)} · {h.durationMin} min
          </Text>
          <Text style={[ui.tiny, { color: C.soft, fontWeight: '600' }]}>Carga total: {fmt(h.volume)} kg</Text>
        </View>
        <Text style={{ color: C.gold, fontWeight: '800', fontSize: 14 }}>+{h.xp} XP</Text>
      </View>
      {h.exs.length > 0 && (
        <Text style={[ui.tiny, { color: C.soft }]} onPress={() => setOpen(open === h.id ? null : h.id)}>
          {open === h.id ? 'Ocultar detalhes ▲' : 'Ver exercícios ▼'}
        </Text>
      )}
      {open === h.id &&
        h.exs.map((e) => (
          <Text key={e.name} style={ui.tiny}>
            • {e.name}: {e.sets.map((x) => `${x.w}kg×${x.r}`).join(', ')}
          </Text>
        ))}
    </Card>
  ));
}

/** Força, resistência e agilidade lado a lado. `plus` mostra o ganho do dia. */
export function StatsRow({ stats, plus }: { stats: Stats; plus?: Stats }) {
  const items = [
    { label: 'Força', key: 'str', color: C.red },
    { label: 'Resistência', key: 'end', color: C.sky },
    { label: 'Agilidade', key: 'agi', color: C.gold },
  ] as const;
  return (
    <View style={s.stats}>
      {items.map((st) => (
        <View key={st.key} style={s.stat}>
          <Text style={{ color: C.muted, fontSize: 12 }}>{st.label}</Text>
          <Text style={{ color: st.color, fontWeight: '800', fontSize: 17 }}>
            {stats[st.key]}
            {!!plus?.[st.key] && <Text style={{ color: C.faint, fontSize: 13 }}> +{plus[st.key]}</Text>}
          </Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 8, alignSelf: 'stretch' },
  stat: { flex: 1, backgroundColor: 'rgba(13,7,32,0.6)', borderRadius: 12, padding: 8 },
});
