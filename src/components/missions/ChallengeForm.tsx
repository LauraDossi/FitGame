import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Chip, Field, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { CHALLENGE_TYPES, DEFAULT_CHALLENGE_EXERCISE, EXERCISES } from '@/game/data';
import { challengeLabel, fmt } from '@/game/logic';
import type { ChallengeTypeId, Npc } from '@/game/types';
import { haptic } from '@/lib/haptics';
import type { PublicPlayer } from '@/services/shared';
import { useGame, useProfile } from '@/state/context';

/** Contra quem: um atleta bot ou outro jogador real. */
export type ChallengeTarget = { kind: 'bot'; npc: Npc } | { kind: 'real'; player: PublicPlayer };

export const targetName = (t: ChallengeTarget) => (t.kind === 'bot' ? t.npc.name : t.player.user);

const TYPES = Object.keys(CHALLENGE_TYPES) as ChallengeTypeId[];
const clamp = (t: ChallengeTypeId, v: number) => Math.min(CHALLENGE_TYPES[t].max, Math.max(CHALLENGE_TYPES[t].min, v));

/** Tipo, meta, exercício (no de carga) e aposta. Usado pelo "Desafiar" da aba Social, do perfil e da aba Missões. */
export function ChallengeForm({ target, onSent }: { target: ChallengeTarget; onSent: () => void }) {
  const p = useProfile();
  const { sendChallenge, sendRealChallenge } = useGame();
  const [type, setType] = useState<ChallengeTypeId>('steps');
  const [goal, setGoal] = useState(String(CHALLENGE_TYPES.steps.goal));
  const [exercise, setExercise] = useState(DEFAULT_CHALLENGE_EXERCISE);
  const [stake, setStake] = useState('100');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const name = targetName(target);
  const info = CHALLENGE_TYPES[type];
  const value = clamp(type, Number(goal) || 0);
  const terms = { type, goal: value, exercise };

  // Sugestões de exercício: "qualquer supino", os exercícios do app e os das rotinas do jogador.
  const suggestions = useMemo(
    () => [...new Set([DEFAULT_CHALLENGE_EXERCISE, ...EXERCISES, ...p.routines.flatMap((r) => r.exs.map((e) => e.name))])],
    [p.routines],
  );

  const pick = (t: ChallengeTypeId) => {
    setType(t);
    setGoal(String(CHALLENGE_TYPES[t].goal));
    setError('');
  };
  const step = (dir: number) => setGoal(String(clamp(type, value + dir * info.step)));

  const send = async () => {
    setBusy(true);
    const amount = parseInt(stake, 10);
    const err = target.kind === 'bot' ? sendChallenge(target.npc.name, terms, amount) : await sendRealChallenge(target.player, terms, amount);
    setBusy(false);
    if (err) {
      haptic('error');
      return setError(err);
    }
    onSent();
  };

  return (
    <View style={{ gap: 12 }}>
      <Text style={ui.label}>Tipo de desafio</Text>
      <View style={s.wrap}>
        {TYPES.map((t) => (
          <Chip key={t} active={type === t} onPress={() => pick(t)}>
            {`${CHALLENGE_TYPES[t].icon} ${CHALLENGE_TYPES[t].label}`}
          </Chip>
        ))}
      </View>

      <Text style={ui.label}>Meta</Text>
      <View style={s.goalRow}>
        <Button variant="muted" label="−" accessibilityLabel="Diminuir meta" onPress={() => step(-1)} style={s.stepBtn} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <TextInput
            value={goal}
            onChangeText={(t) => setGoal(t.replace(/\D/g, ''))}
            onBlur={() => setGoal(String(value))}
            keyboardType="number-pad"
            accessibilityLabel={`Meta em ${info.unit}`}
            style={s.goalInput}
          />
          <Text style={ui.small}>{info.unit}</Text>
        </View>
        <Button variant="muted" label="+" accessibilityLabel="Aumentar meta" onPress={() => step(1)} style={s.stepBtn} />
      </View>
      <Text style={[ui.tiny, { textAlign: 'center' }]}>
        Entre {fmt(info.min)} e {fmt(info.max)} {info.unit}
      </Text>

      {type === 'bench' && (
        <>
          <Field label="Exercício" value={exercise} onChangeText={setExercise} maxLength={40} placeholder="Ex.: Agachamento livre" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {suggestions.map((e) => (
              <Chip key={e} active={exercise === e} onPress={() => setExercise(e)}>
                {e === DEFAULT_CHALLENGE_EXERCISE ? 'Qualquer supino' : e}
              </Chip>
            ))}
          </ScrollView>
          <Text style={ui.tiny}>Vale a carga de qualquer exercício do treino cujo nome contenha esse texto.</Text>
        </>
      )}

      <View style={s.preview}>
        <Text style={ui.h3}>
          {info.icon} {challengeLabel(terms)}
        </Text>
        <Text style={ui.tiny}>Quem chegar primeiro na meta vence.</Text>
      </View>

      <Field
        label={`Aposta de moedas 🪙 (você tem ${fmt(p.coins)})`}
        value={stake}
        onChangeText={(t) => setStake(t.replace(/\D/g, ''))}
        keyboardType="number-pad"
      />
      <Text style={ui.small}>
        Quem completar a meta primeiro leva <Text style={{ color: C.gold, fontWeight: '700' }}>{fmt((parseInt(stake, 10) || 0) * 2)}</Text>{' '}
        moedas. Sua aposta é descontada agora{target.kind === 'real' ? ` e ${name} precisa aceitar` : ''}.
      </Text>
      {error ? <Text style={{ color: C.red, fontSize: 14 }}>{error}</Text> : null}
      <Button label={busy ? 'Enviando…' : `⚔️ Desafiar ${name}`} onPress={send} disabled={busy} />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: { width: 56 },
  goalInput: { color: C.text, fontSize: 32, fontWeight: '800', textAlign: 'center', minWidth: 120, fontVariant: ['tabular-nums'] },
  preview: { borderWidth: 1, borderColor: 'rgba(251,191,36,0.4)', borderRadius: 14, padding: 12, gap: 2, backgroundColor: 'rgba(251,191,36,0.08)' },
});
