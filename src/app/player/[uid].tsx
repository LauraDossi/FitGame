import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { GearChip } from '@/components/avatar/GearChip';
import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { StatsRow, WorkoutHistory } from '@/components/profile/WorkoutHistory';
import { Button, Empty, Screen, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { itemById } from '@/game/data';
import { fmt, heroPower } from '@/game/logic';
import type { WorkoutLog } from '@/game/types';
import { followCounts, getPlayer, loadWorkouts } from '@/services/players';
import { errorMessage, type PublicPlayer } from '@/services/shared';
import { useGame, useProfile } from '@/state/context';

/** Perfil de outro jogador real, lido do Firestore. */
export default function PlayerScreen() {
  const { uid: otherUid } = useLocalSearchParams<{ uid: string }>();
  const p = useProfile();
  const { social, toggleFollowPlayer } = useGame();
  const router = useRouter();
  const [data, setData] = useState<{ player: PublicPlayer | null; history: WorkoutLog[]; counts: { followers: number; following: number } } | null>(null);
  const [error, setError] = useState('');

  const following = social.following.includes(otherUid);
  const followsMe = social.followers.includes(otherUid);

  // Recarrega quando eu sigo/deixo de seguir, para o número de seguidores acompanhar.
  useEffect(() => {
    let alive = true;
    Promise.all([getPlayer(otherUid), loadWorkouts(otherUid), followCounts(otherUid)])
      .then(([player, history, counts]) => {
        if (alive) setData({ player, history, counts });
      })
      .catch((e) => {
        if (alive) setError(errorMessage(e));
      });
    return () => {
      alive = false;
    };
  }, [otherUid, following]);

  if (error) return <Empty>{error}</Empty>;
  if (!data) return <ActivityIndicator color={C.soft} style={{ marginTop: 40 }} />;
  const u = data.player;
  if (!u) return <Empty>Jogador não encontrado.</Empty>;

  const myPower = heroPower(p);
  const diff = u.power - myPower; // > 0: o jogador é mais forte que você
  const mutual = following && followsMe;
  const gear = Object.values(u.eq).flatMap((id) => {
    const item = id ? itemById(id) : undefined;
    return item && item.slot !== 'skin' ? [item] : [];
  });
  const counters = [
    { label: 'Nível', value: u.lvl },
    { label: 'Seguidores', value: data.counts.followers },
    { label: 'Seguindo', value: data.counts.following },
    { label: 'Treinos', value: data.history.length },
  ];

  return (
    <Screen>
      <Stack.Screen options={{ title: u.user }} />
      <LinearGradient colors={['rgba(109,40,217,0.35)', C.panel]} style={s.card}>
        <View style={s.topRow}>
          <View style={s.power}>
            <Text style={{ color: C.text, fontSize: 14 }}>
              Poder <Text style={{ fontWeight: '800' }}>{fmt(u.power)}</Text>
            </Text>
          </View>
          {mutual ? <Text style={s.badge}>Vocês se seguem</Text> : followsMe ? <Text style={s.badge}>Te segue</Text> : null}
        </View>
        <View style={s.glow} />
        <HeroAvatar eq={u.eq} look={u.look} size={240} />
        <Text style={[ui.title, { marginTop: 4 }]}>{u.user}</Text>
        <Text style={ui.small}>
          Classe: <Text style={{ color: C.gold, fontWeight: '600' }}>{u.cls}</Text>
        </Text>

        {gear.length > 0 && (
          <View style={s.gear}>
            {gear.map((i) => (
              <GearChip key={i.id} item={i} />
            ))}
          </View>
        )}

        <View style={s.counters}>
          {counters.map((c, i) => (
            <View key={c.label} style={[s.counter, i > 0 && { borderLeftWidth: 1, borderLeftColor: C.line }]}>
              <Text style={[ui.h3, { fontSize: 18 }]}>{fmt(c.value)}</Text>
              <Text style={ui.tiny}>{c.label}</Text>
            </View>
          ))}
        </View>

        <StatsRow stats={u.stats} />
        <Text style={[ui.small, { textAlign: 'center' }]}>
          Seu poder: <Text style={{ color: C.text, fontWeight: '700' }}>{fmt(myPower)}</Text>
          {' · '}
          {diff === 0 ? (
            'vocês estão empatados'
          ) : (
            <Text style={{ color: diff > 0 ? C.red : '#69db7c', fontWeight: '700' }}>
              {diff > 0 ? `${fmt(diff)} abaixo` : `${fmt(-diff)} acima`}
            </Text>
          )}
        </Text>

        <Button
          variant={following ? 'muted' : 'primary'}
          label={following ? 'Seguindo ✓' : followsMe ? 'Seguir de volta' : 'Seguir'}
          onPress={() => toggleFollowPlayer(otherUid)}
          style={{ alignSelf: 'stretch' }}
        />
        {mutual ? (
          <View style={s.actions}>
            <Button
              variant="gold"
              label="⚔️ Desafiar"
              onPress={() => router.push({ pathname: '/challenge/new', params: { player: otherUid } })}
              style={{ flex: 1 }}
            />
            <Button
              variant="ghost"
              label="🏟️ Duelo"
              onPress={() => router.push({ pathname: '/duel/new', params: { player: otherUid } })}
              style={{ flex: 1 }}
            />
          </View>
        ) : (
          following && <Text style={[ui.tiny, { textAlign: 'center' }]}>Você poderá desafiar quando {u.user} seguir você de volta.</Text>
        )}
      </LinearGradient>

      <Text style={ui.h3}>Histórico de treinos</Text>
      <WorkoutHistory logs={data.history} empty={`${u.user} ainda não registrou treinos.`} />
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 1, borderColor: C.line, padding: 18, alignItems: 'center', gap: 10, overflow: 'hidden' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', alignSelf: 'stretch', minHeight: 28 },
  power: {
    backgroundColor: 'rgba(13,7,32,0.7)',
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badge: {
    color: C.soft,
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: 'rgba(139,92,246,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  glow: { position: 'absolute', top: 70, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(139,92,246,0.18)' },
  gear: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  counters: { flexDirection: 'row', paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line, alignSelf: 'stretch' },
  counter: { flex: 1, alignItems: 'center' },
  actions: { flexDirection: 'row', gap: 10, alignSelf: 'stretch' },
});
