import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Card, Screen, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { MISSION_TYPES } from '@/game/data';
import { fmt, missionDesc, missionXp } from '@/game/logic';
import type { MissionType } from '@/game/types';
import { useGame, useProfile } from '@/state/context';

const TYPES = Object.keys(MISSION_TYPES) as MissionType[];
const clamp = (t: MissionType, v: number) => Math.min(MISSION_TYPES[t].max, Math.max(MISSION_TYPES[t].min, v));

/** Criar (type = "new") ou editar uma missão diária personalizada. */
export default function MissionScreen() {
  const { type: param } = useLocalSearchParams<{ type: string }>();
  const p = useProfile();
  const { saveMission, removeMission } = useGame();
  const router = useRouter();
  const editing = p.missions.find((m) => m.type === param);
  // Cada tipo de missão só pode existir uma vez.
  const free = TYPES.filter((t) => !p.missions.some((m) => m.type === t));
  const [type, setType] = useState<MissionType | undefined>(editing?.type ?? free[0]);
  const [goal, setGoal] = useState(String(editing?.goal ?? (type ? MISSION_TYPES[type].refGoal : '')));

  if (!type)
    return (
      <Screen>
        <Text style={ui.text}>Você já tem uma missão de cada tipo. Edite ou remova uma delas para trocar.</Text>
      </Screen>
    );

  const info = MISSION_TYPES[type];
  const value = clamp(type, Number(goal) || 0);
  const pick = (t: MissionType) => {
    setType(t);
    setGoal(String(MISSION_TYPES[t].refGoal));
  };
  const step = (dir: number) => setGoal(String(clamp(type, value + dir * info.step)));

  return (
    <Screen>
      <Stack.Screen options={{ title: editing ? 'Editar missão' : 'Nova missão diária' }} />
      <Text style={ui.small}>A missão “Concluir 1 treino hoje” é fixa para todos. As outras você escolhe aqui.</Text>

      {!editing && (
        <>
          <Text style={ui.h3}>Tipo</Text>
          <View style={{ gap: 8 }}>
            {free.map((t) => (
              <Pressable
                key={t}
                onPress={() => pick(t)}
                accessibilityLabel={`Missão ${MISSION_TYPES[t].title}`}
                accessibilityState={{ selected: type === t }}
                style={[s.type, type === t && s.selected]}>
                <Text style={{ fontSize: 22 }}>{MISSION_TYPES[t].icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={ui.h3}>{MISSION_TYPES[t].title}</Text>
                  <Text style={ui.tiny}>
                    {MISSION_TYPES[t].verb} {MISSION_TYPES[t].unit} por dia
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <Text style={ui.h3}>Meta diária</Text>
      <View style={s.goalRow}>
        <Button variant="muted" label="−" onPress={() => step(-1)} style={s.stepBtn} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <TextInput
            value={goal}
            onChangeText={(t) => setGoal(t.replace(/\D/g, ''))}
            onBlur={() => setGoal(String(value))}
            keyboardType="number-pad"
            accessibilityLabel="Meta"
            style={s.goalInput}
          />
          <Text style={ui.small}>{info.unit}</Text>
        </View>
        <Button variant="muted" label="+" onPress={() => step(1)} style={s.stepBtn} />
      </View>
      <Text style={[ui.tiny, { textAlign: 'center' }]}>
        Entre {fmt(info.min)} e {fmt(info.max)} {info.unit}
      </Text>

      <Card style={[ui.row, { gap: 12 }]}>
        <Text style={{ fontSize: 26 }}>{info.icon}</Text>
        <View style={{ flex: 1 }}>
          <Text style={ui.h3}>{info.title}</Text>
          <Text style={ui.small}>{missionDesc({ type, goal: value })}</Text>
        </View>
        <Text style={s.reward}>+{missionXp(type, value)} XP</Text>
      </Card>
      <Text style={ui.tiny}>Metas maiores valem mais XP (até 300). Cada missão rende uma vez por dia.</Text>

      <Button
        label="Salvar missão"
        onPress={() => {
          saveMission({ type, goal: value });
          router.back();
        }}
      />
      {editing && (
        <Button
          variant="danger"
          label="Remover missão"
          onPress={() => {
            removeMission(editing.type);
            router.back();
          }}
        />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  type: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.panel },
  selected: { borderColor: C.soft, borderWidth: 3 },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: { width: 56 },
  goalInput: { color: C.text, fontSize: 32, fontWeight: '800', textAlign: 'center', minWidth: 120, fontVariant: ['tabular-nums'] },
  reward: { color: C.gold, fontWeight: '800', fontSize: 16 },
});
