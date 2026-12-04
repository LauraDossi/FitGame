import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Chip, Field, Screen, styles as ui } from '@/components/ui';
import { LabeledNumberField } from '@/components/workout/LabeledNumberField';
import { C } from '@/constants/theme';
import { EXERCISES } from '@/game/data';
import { uid } from '@/game/logic';
import { haptic } from '@/lib/haptics';
import { useGame, useProfile } from '@/state/context';

// Enquanto edita, os números ficam como texto para aceitar campo vazio.
type Draft = { key: string; name: string; sets: string; kg: string; reps: string };

const LIMITS = { sets: [1, 10], kg: [0, 1000], reps: [1, 100] } as const;

/** Criar (id = "new") ou editar uma rotina de treino. */
export default function RoutineScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = useProfile();
  const { saveRoutine, deleteRoutine } = useGame();
  const router = useRouter();
  const existing = p.routines.find((r) => r.id === id);
  const [name, setName] = useState(existing?.name ?? '');
  const [exs, setExs] = useState<Draft[]>(() =>
    existing
      ? existing.exs.map((e) => ({ key: uid(), name: e.name, sets: String(e.sets), kg: String(e.kg), reps: String(e.reps) }))
      : [{ key: uid(), name: '', sets: '3', kg: '20', reps: '10' }],
  );
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!confirmDelete) return;
    const t = setTimeout(() => setConfirmDelete(false), 3000);
    return () => clearTimeout(t);
  }, [confirmDelete]);

  const edit = (key: string, patch: Partial<Draft>) => setExs((l) => l.map((e) => (e.key === key ? { ...e, ...patch } : e)));

  const fail = (msg: string) => {
    haptic('error');
    setError(msg);
  };

  const save = () => {
    const title = name.trim();
    if (!title) return fail('Dê um nome para a rotina.');
    const filled = exs.filter((e) => e.name.trim());
    if (!filled.length) return fail('Adicione pelo menos um exercício.');
    const out = [];
    for (const e of filled) {
      const n = { sets: Number(e.sets), kg: Number(e.kg.replace(',', '.')), reps: Number(e.reps) };
      for (const k of ['sets', 'kg', 'reps'] as const) {
        const [min, max] = LIMITS[k];
        if (!Number.isFinite(n[k]) || n[k] < min || n[k] > max)
          return fail(`${e.name.trim()}: ${k === 'sets' ? 'séries' : k === 'kg' ? 'carga' : 'repetições'} deve ficar entre ${min} e ${max}.`);
      }
      out.push({ name: e.name.trim(), sets: Math.round(n.sets), kg: n.kg, reps: Math.round(n.reps) });
    }
    saveRoutine({ id: existing?.id ?? uid(), name: title, exs: out });
    router.back();
  };

  const remove = () => {
    if (!existing) return;
    if (!confirmDelete) return setConfirmDelete(true);
    deleteRoutine(existing.id);
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <Stack.Screen options={{ title: existing ? 'Editar rotina' : 'Nova rotina' }} />
      <Screen>
        <Field
          label="Nome da rotina"
          value={name}
          onChangeText={(t) => {
            setName(t);
            setError('');
          }}
          placeholder="Ex.: Treino A · Peito e tríceps"
        />

        {exs.map((e, i) => {
          const q = e.name.trim().toLowerCase();
          const suggestions = q ? EXERCISES.filter((x) => x.toLowerCase().includes(q) && x.toLowerCase() !== q).slice(0, 4) : [];
          return (
            <Card key={e.key} style={{ gap: 10 }}>
              <View style={[ui.row, { justifyContent: 'space-between' }]}>
                <Text style={ui.section}>Exercício {i + 1}</Text>
                {exs.length > 1 && (
                  <Pressable onPress={() => setExs((l) => l.filter((x) => x.key !== e.key))} hitSlop={8}>
                    <Text style={{ color: '#fca5a5', fontSize: 14, fontWeight: '600' }}>Remover</Text>
                  </Pressable>
                )}
              </View>
              <Field value={e.name} onChangeText={(t) => edit(e.key, { name: t })} placeholder="Nome do exercício" accessibilityLabel={`Nome do exercício ${i + 1}`} />
              {suggestions.length > 0 && (
                <View style={s.chips}>
                  {suggestions.map((x) => (
                    <Chip key={x} onPress={() => edit(e.key, { name: x })}>
                      {x}
                    </Chip>
                  ))}
                </View>
              )}
              <View style={s.numbers}>
                <LabeledNumberField label="Séries" value={e.sets} onChange={(t) => edit(e.key, { sets: t })} />
                <LabeledNumberField label="Carga (kg)" value={e.kg} decimal onChange={(t) => edit(e.key, { kg: t })} />
                <LabeledNumberField label="Repetições" value={e.reps} onChange={(t) => edit(e.key, { reps: t })} />
              </View>
            </Card>
          );
        })}

        <Button
          variant="ghost"
          label="+ Adicionar exercício"
          onPress={() => setExs((l) => [...l, { key: uid(), name: '', sets: '3', kg: l.at(-1)?.kg ?? '20', reps: '10' }])}
        />
        {error ? <Text style={{ color: C.red, fontSize: 14 }}>{error}</Text> : null}
        <Button label="Salvar rotina" onPress={save} />
        {existing && (
          <Button variant="danger" label={confirmDelete ? 'Toque de novo para apagar' : 'Apagar rotina'} onPress={remove} />
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  numbers: { flexDirection: 'row', gap: 8 },
});
