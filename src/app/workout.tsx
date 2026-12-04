import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Chip, Empty, Field, Screen, styles as ui } from '@/components/ui';
import { SetNumberInput } from '@/components/workout/SetNumberInput';
import { C } from '@/constants/theme';
import { EXERCISES } from '@/game/data';
import { fmt, workoutTotals, workoutXp } from '@/game/logic';
import type { ActiveWorkout } from '@/game/types';
import { useNow } from '@/hooks/useNow';
import { haptic } from '@/lib/haptics';
import { useGame, useProfile } from '@/state/context';

const clock = (ms: number) => {
  const t = Math.floor(ms / 1000);
  const h = Math.floor(t / 3600);
  const mm = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
  const ss = String(t % 60).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

export default function WorkoutScreen() {
  const p = useProfile();
  const { updateWorkout, discardWorkout, finishWorkout, toast } = useGame();
  const router = useRouter();
  const now = useNow(1000);
  const [newEx, setNewEx] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  useEffect(() => {
    if (!confirmDiscard) return;
    const id = setTimeout(() => setConfirmDiscard(false), 3000);
    return () => clearTimeout(id);
  }, [confirmDiscard]);

  const w = p.workout;
  if (!w) return <Redirect href="/missions" />;

  const totals = workoutTotals(w);
  const edit = (fn: (w: ActiveWorkout) => void) =>
    updateWorkout((cur) => {
      const copy: ActiveWorkout = JSON.parse(JSON.stringify(cur));
      fn(copy);
      return copy;
    });

  const addExercise = (name: string) => {
    name = name.trim();
    if (!name) return toast('Digite o nome do exercício.');
    edit((d) => d.exs.push({ name, sets: [{ w: 20, r: 10, ok: false }] }));
    setNewEx('');
  };

  const finish = () => {
    const err = finishWorkout();
    if (err) {
      haptic('error');
      return toast(err);
    }
    router.dismissTo('/profile');
  };

  const discard = () => {
    if (!confirmDiscard) return setConfirmDiscard(true);
    discardWorkout();
    router.back();
  };

  const q = newEx.trim().toLowerCase();
  const suggestions = EXERCISES.filter((e) => e.toLowerCase().includes(q) && !w.exs.some((x) => x.name === e)).slice(0, q ? 6 : 4);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <Screen>
        <View>
          <Text style={ui.tiny}>Tempo</Text>
          <Text style={s.time}>{clock(now - w.startedAt)}</Text>
          <Text style={ui.small}>
            {fmt(totals.volume)} kg · {totals.done}/{totals.total} séries · +{totals.done ? workoutXp(totals.done) : 0} XP
          </Text>
        </View>
        <View style={[ui.row, { gap: 8 }]}>
          <Button
            variant={confirmDiscard ? 'danger' : 'muted'}
            label={confirmDiscard ? 'Confirmar?' : 'Descartar'}
            onPress={discard}
            style={{ flex: 1 }}
          />
          <Button label="✓ Concluir" onPress={finish} style={{ flex: 2 }} />
        </View>

        <Field
          value={w.title}
          onChangeText={(t) => updateWorkout((cur) => ({ ...cur, title: t }))}
          accessibilityLabel="Nome do treino"
          placeholder="Nome do treino"
          style={{ fontWeight: '600' }}
        />

        {w.exs.length === 0 && <Empty>Treino vazio. Adicione um exercício abaixo.</Empty>}

        {w.exs.map((ex, i) => (
          <Card key={`${ex.name}-${i}`} style={{ gap: 10 }}>
            <View style={[ui.row, s.exHead]}>
              <Text style={[ui.h3, { flex: 1 }]}>🏋️ {ex.name}</Text>
              <Pressable onPress={() => edit((d) => d.exs.splice(i, 1))} hitSlop={8}>
                <Text style={{ color: '#fca5a5', fontSize: 14, fontWeight: '600' }}>Remover</Text>
              </Pressable>
            </View>
            {ex.sets.map((set, j) => (
              <View key={j} style={[ui.row, { gap: 8 }]}>
                <Text style={s.setNum}>{j + 1}</Text>
                <SetNumberInput
                  value={set.w}
                  label="Carga em kg"
                  decimal
                  onChange={(n) => edit((d) => void (d.exs[i].sets[j].w = n))}
                />
                <Text style={s.unit}>kg</Text>
                <SetNumberInput value={set.r} label="Repetições" onChange={(n) => edit((d) => void (d.exs[i].sets[j].r = n))} />
                <Text style={s.unit}>reps</Text>
                <View style={{ flex: 1 }} />
                <Pressable
                  accessibilityLabel="Concluir série"
                  accessibilityState={{ checked: set.ok }}
                  onPress={() => {
                    haptic(set.ok ? 'tap' : 'success');
                    edit((d) => void (d.exs[i].sets[j].ok = !d.exs[i].sets[j].ok));
                  }}
                  style={[s.check, set.ok && { backgroundColor: C.pri }]}>
                  <Text style={{ color: set.ok ? '#fff' : C.faint, fontWeight: '800' }}>✓</Text>
                </Pressable>
                <Pressable accessibilityLabel="Apagar série" hitSlop={6} onPress={() => edit((d) => void d.exs[i].sets.splice(j, 1))}>
                  <Text style={{ color: C.faint, fontSize: 18, fontWeight: '700', paddingHorizontal: 2 }}>✕</Text>
                </Pressable>
              </View>
            ))}
            <Button
              small
              variant="muted"
              label="+ Adicionar série"
              onPress={() =>
                edit((d) => {
                  const last = d.exs[i].sets.at(-1) ?? { w: 20, r: 10 };
                  d.exs[i].sets.push({ w: last.w, r: last.r, ok: false });
                })
              }
            />
          </Card>
        ))}

        <Card style={{ gap: 10 }}>
          <Text style={ui.section}>Adicionar exercício</Text>
          <View style={[ui.row, { gap: 8 }]}>
            <View style={{ flex: 1 }}>
              <Field
                value={newEx}
                onChangeText={setNewEx}
                placeholder="Ex.: Rosca martelo"
                accessibilityLabel="Novo exercício"
                onSubmitEditing={() => addExercise(newEx)}
                returnKeyType="done"
              />
            </View>
            <Button small label="+ Adicionar" onPress={() => addExercise(newEx)} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {suggestions.map((e) => (
              <Chip key={e} onPress={() => addExercise(e)}>
                {e}
              </Chip>
            ))}
          </View>
        </Card>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  time: { color: C.text, fontSize: 28, fontWeight: '800', fontVariant: ['tabular-nums'] },
  exHead: { borderBottomColor: C.line, borderBottomWidth: 1, paddingBottom: 8 },
  setNum: { width: 22, color: C.faint, fontWeight: '700', textAlign: 'center', fontSize: 14 },
  unit: { color: C.faint, fontSize: 12, marginLeft: -4 },
  check: { width: 32, height: 32, borderRadius: 8, backgroundColor: C.line, alignItems: 'center', justifyContent: 'center' },
});
