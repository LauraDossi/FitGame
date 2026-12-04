import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ChallengeCard, RealChallengeCard } from '@/components/missions/ChallengeCards';
import { DuelSection } from '@/components/missions/DuelSection';
import { Bar, Button, Card, Screen, Title, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { challengeLabel, dailyMissions, fmt, missionClaimed, missionProgress, workoutTotals } from '@/game/logic';
import type { Routine } from '@/game/types';
import { useNow } from '@/hooks/useNow';
import { useGame, useProfile } from '@/state/context';

export default function MissionsScreen() {
  const p = useProfile();
  const { startWorkout, claimMission, uid, realChallenges, respondRealChallenge, cancelRealChallenge } = useGame();
  const router = useRouter();
  const now = useNow(1000);

  const start = (title: string, routine?: Routine) => {
    startWorkout(
      title,
      routine ? routine.exs.map((e) => ({ name: e.name, sets: Array.from({ length: e.sets }, () => ({ w: e.kg, r: e.reps, ok: false })) })) : [],
    );
    router.push('/workout');
  };

  const active = p.challenges.filter((c) => c.status === 'active');
  const pending = p.challenges.filter((c) => c.status === 'pending');
  // Contra jogadores reais.
  const realActive = realChallenges.filter((c) => c.status === 'active');
  const realInvites = realChallenges.filter((c) => c.status === 'pending' && c.to === uid);
  const realSent = realChallenges.filter((c) => c.status === 'pending' && c.from === uid);

  return (
    <Screen>
      <Title sub="Comece uma das suas rotinas ou monte o treino na hora">Treinos</Title>
      {p.workout ? (
        <Card style={{ borderColor: C.pri, gap: 10 }}>
          <Text style={ui.h3}>🏋️ {p.workout.title || 'Treino livre'}</Text>
          <Text style={ui.small}>
            Em andamento há {Math.floor((now - p.workout.startedAt) / 60000)} min · {workoutTotals(p.workout).done}/
            {workoutTotals(p.workout).total} séries
          </Text>
          <Button label="Continuar treino" onPress={() => router.push('/workout')} />
        </Card>
      ) : (
        <>
          <Button label="+ Iniciar treino livre" onPress={() => start('Treino livre')} />
          <Button variant="ghost" label="📝 Nova rotina" onPress={() => router.push({ pathname: '/routine/[id]', params: { id: 'new' } })} />
          <Text style={ui.section}>Minhas rotinas</Text>
          {p.routines.length ? (
            p.routines.map((r) => (
              <Card key={r.id} style={s.rowCard}>
                <View style={{ flex: 1 }}>
                  <Text style={ui.h3}>{r.name}</Text>
                  <Text style={ui.tiny} numberOfLines={1}>
                    {r.exs.length} exercício{r.exs.length > 1 ? 's' : ''} · {r.exs.slice(0, 3).map((e) => e.name).join(', ')}
                  </Text>
                </View>
                <Button
                  small
                  variant="muted"
                  label="✏️"
                  accessibilityLabel={`Editar ${r.name}`}
                  onPress={() => router.push({ pathname: '/routine/[id]', params: { id: r.id } })}
                />
                <Button small variant="ghost" label="Iniciar" onPress={() => start(r.name, r)} />
              </Card>
            ))
          ) : (
            <Text style={ui.small}>Você ainda não tem rotinas. Toque em “Nova rotina” para montar a sua.</Text>
          )}
        </>
      )}

      <View style={s.hr} />
      <Title sub="Cumpra objetivos e vença seus oponentes">Missões e desafios</Title>

      <DuelSection now={now} />

      <Text style={[ui.section, { color: C.gold }]}>⚔️ Desafios PvP ativos</Text>
      <Button variant="gold" label="⚔️ Desafiar" onPress={() => router.push('/challenge/new')} />
      {uid &&
        realInvites.map((c) => (
          <View key={c.id} style={s.invite}>
            <Text style={[ui.small, { color: C.text }]}>
              ⚔️ <Text style={{ fontWeight: '800' }}>{c.fromName}</Text> te desafiou: {challengeLabel(c)} · aposta 🪙 {fmt(c.stake)}
            </Text>
            <View style={[ui.row, { gap: 8 }]}>
              <Button small variant="muted" label="Recusar" onPress={() => respondRealChallenge(c, false)} style={{ flex: 1 }} />
              <Button small label="Aceitar" onPress={() => respondRealChallenge(c, true)} style={{ flex: 1 }} />
            </View>
          </View>
        ))}
      {uid && realActive.map((c) => <RealChallengeCard key={c.id} c={c} me={uid} />)}
      {active.map((c) => (
        <ChallengeCard key={c.id} c={c} now={now} />
      ))}
      {!active.length && !realActive.length && !realInvites.length && <Text style={ui.small}>Nenhum desafio ativo.</Text>}
      {realSent.map((c) => (
        <View key={c.id} style={[s.pending, ui.row, { gap: 8 }]}>
          <Text style={[ui.small, { flex: 1 }]}>
            ⏳ Aguardando {c.toName} aceitar o desafio: {challengeLabel(c)}
          </Text>
          <Button small variant="danger" label="Cancelar" onPress={() => cancelRealChallenge(c)} />
        </View>
      ))}
      {pending.map((c) => (
        <View key={c.id} style={s.pending}>
          <Text style={ui.small}>
            ⏳ Aguardando {c.opp} aceitar o desafio: {challengeLabel(c)}
          </Text>
        </View>
      ))}

      <View style={s.hr} />
      <Text style={ui.section}>Missões diárias</Text>
      {dailyMissions(p).map((m) => {
        const prog = missionProgress(p, m.id);
        const done = prog >= m.goal;
        const claimed = missionClaimed(p, m.id);
        return (
          <Card key={m.id} style={s.rowCard}>
            <View style={ui.iconBox}>
              <Text style={{ fontSize: 18 }}>{m.icon}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={ui.h3}>{m.title}</Text>
              <Text style={ui.small}>{m.desc}</Text>
              <Bar value={prog / m.goal} color={done ? C.soft : C.pri} style={{ marginTop: 6 }} />
              <Text style={ui.tiny}>
                {fmt(Math.min(prog, m.goal))} / {fmt(m.goal)}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              {claimed ? (
                <Text style={[ui.tiny, { color: C.soft }]}>✓ Resgatado</Text>
              ) : done ? (
                <Button small variant="gold" label={`+${m.xp} XP`} onPress={() => claimMission(m.id)} />
              ) : (
                <Text style={{ color: C.gold, fontWeight: '700', fontSize: 14 }}>+{m.xp} XP</Text>
              )}
              {m.custom && (
                <Button
                  small
                  variant="muted"
                  label="✏️"
                  accessibilityLabel={`Editar missão ${m.title}`}
                  onPress={() => router.push({ pathname: '/mission/[type]', params: { type: m.id } })}
                />
              )}
            </View>
          </Card>
        );
      })}
      {p.missions.length < 4 && (
        <Button variant="ghost" label="+ Nova missão diária" onPress={() => router.push({ pathname: '/mission/[type]', params: { type: 'new' } })} />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hr: { height: 1, backgroundColor: C.line },
  pending: { borderWidth: 1, borderStyle: 'dashed', borderColor: C.line, borderRadius: 12, padding: 10, backgroundColor: C.panel },
  invite: { borderWidth: 1, borderColor: 'rgba(251,191,36,0.4)', borderRadius: 14, padding: 12, gap: 10, backgroundColor: 'rgba(251,191,36,0.08)' },
});
