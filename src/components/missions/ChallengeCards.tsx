import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { challengeExercise, challengeGoal, challengeLabel, challengeProgress, fmt, otherOf, realChallengeMine } from '@/game/logic';
import type { Challenge, ChallengeTerms, RealChallenge } from '@/game/types';
import { useProfile } from '@/state/context';

const hint = (c: ChallengeTerms) =>
  c.type === 'steps'
    ? 'Seus passos contam automaticamente.'
    : c.type === 'bench'
      ? `Registre ${challengeExercise(c)} com essa carga em um treino.`
      : 'Conclua um treino por dia.';

/** Desafio ativo contra um atleta bot. */
export function ChallengeCard({ c, now }: { c: Challenge; now: number }) {
  const p = useProfile();
  const { mine, theirs } = challengeProgress(p, c, now);
  return <VersusCard terms={c} opp={c.opp} mine={mine} theirs={theirs} reward={c.reward} />;
}

/** Desafio contra outro jogador: meu progresso calculado aqui, o dele lido do Firestore. */
export function RealChallengeCard({ c, me }: { c: RealChallenge; me: string }) {
  const p = useProfile();
  const other = otherOf(c, me);
  return (
    <VersusCard terms={c} opp={other.name} mine={realChallengeMine(p, c, me)} theirs={c.progress?.[other.uid] ?? 0} reward={c.stake * 2} real />
  );
}

/** Placar de um desafio: minha barra cresce da esquerda, a do oponente da direita. */
function VersusCard({
  terms,
  opp,
  mine,
  theirs,
  reward,
  real,
}: {
  terms: ChallengeTerms;
  opp: string;
  mine: number;
  theirs: number;
  reward: number;
  real?: boolean;
}) {
  const goal = challengeGoal(terms);
  const pct = (v: number) => `${Math.min(1, v / goal) * 50}%` as const;

  return (
    <LinearGradient colors={['rgba(251,191,36,0.1)', C.panel]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.card}>
      <View style={[ui.row, { justifyContent: 'space-between', gap: 8 }]}>
        <View style={{ flex: 1 }}>
          <Text style={[ui.h3, { fontSize: 14 }]}>{challengeLabel(terms)}</Text>
          <Text style={ui.tiny}>
            vs <Text style={{ color: C.gold, fontWeight: '600' }}>{opp}</Text>
            {real ? ' · jogador' : ' · bot'}
          </Text>
        </View>
        <Text style={s.reward}>🪙 {fmt(reward)}</Text>
      </View>
      <View style={[ui.row, { justifyContent: 'space-between' }]}>
        <Text style={[ui.tiny, { color: C.text }]}>Você ({fmt(mine)})</Text>
        <Text style={[ui.tiny, { color: C.text }]}>
          {opp} ({fmt(theirs)})
        </Text>
      </View>
      <View style={s.versus}>
        <View style={{ width: pct(mine), backgroundColor: C.pri }} />
        <View style={{ flex: 1 }} />
        <View style={{ width: pct(theirs), backgroundColor: C.red }} />
      </View>
      <Text style={ui.tiny}>{hint(terms)}</Text>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, borderColor: 'rgba(251,191,36,0.3)', padding: 14, gap: 8 },
  reward: {
    color: C.gold,
    fontWeight: '700',
    fontSize: 14,
    backgroundColor: 'rgba(251,191,36,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  versus: { flexDirection: 'row', height: 8, borderRadius: 8, overflow: 'hidden', backgroundColor: C.ink },
});
