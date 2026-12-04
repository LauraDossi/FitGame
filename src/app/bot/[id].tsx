import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GearChip } from '@/components/avatar/GearChip';
import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { StatsRow, WorkoutHistory } from '@/components/profile/WorkoutHistory';
import { Button, Empty, Screen, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { itemById, NPC_DETAILS, npcHistory } from '@/game/data';
import { fmt, heroPower, npcPower } from '@/game/logic';
import { useGame, useProfile } from '@/state/context';

export default function BotProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = useProfile();
  const { toggleFollow } = useGame();
  const router = useRouter();
  const history = useMemo(() => npcHistory(id), [id]);

  const npc = p.npcs.find((n) => n.id === id);
  const d = NPC_DETAILS[id];
  if (!npc || !d) return <Empty>Atleta não encontrado.</Empty>;

  const power = npcPower(npc);
  const myPower = heroPower(p);
  const diff = power - myPower; // > 0: o atleta é mais forte que você
  const mutual = npc.following && npc.followsMe;
  const busy = p.challenges.some((c) => c.opp === npc.name);
  const gear = Object.values(d.eq).flatMap((id) => {
    const item = id ? itemById(id) : undefined;
    return item && item.slot !== 'skin' ? [item] : [];
  });

  const counters = [
    { label: 'Nível', value: npc.lvl },
    { label: 'Seguidores', value: d.followers + (npc.following ? 1 : 0) },
    { label: 'Treinos', value: history.length },
  ];

  return (
    <Screen>
      <Stack.Screen options={{ title: npc.name }} />
      <LinearGradient colors={['rgba(109,40,217,0.35)', C.panel]} style={s.card}>
        <View style={s.topRow}>
          <View style={s.power}>
            <Text style={{ color: C.text, fontSize: 14 }}>
              Poder <Text style={{ fontWeight: '800' }}>{fmt(power)}</Text>
            </Text>
          </View>
          {mutual ? (
            <Text style={s.badge}>Vocês se seguem</Text>
          ) : npc.followsMe ? (
            <Text style={s.badge}>Te segue</Text>
          ) : null}
        </View>
        <View style={s.glow} />
        <HeroAvatar eq={d.eq} look={d.look} size={240} />
        <Text style={[ui.title, { marginTop: 4 }]}>{npc.name}</Text>
        <Text style={ui.small}>
          Classe: <Text style={{ color: C.gold, fontWeight: '600' }}>{npc.cls}</Text>
        </Text>

        <View style={s.gear}>
          {gear.map((i) => (
            <GearChip key={i.id} item={i} />
          ))}
        </View>

        <View style={s.counters}>
          {counters.map((c, i) => (
            <View key={c.label} style={[s.counter, i > 0 && { borderLeftWidth: 1, borderLeftColor: C.line }]}>
              <Text style={[ui.h3, { fontSize: 18 }]}>{fmt(c.value)}</Text>
              <Text style={ui.tiny}>{c.label}</Text>
            </View>
          ))}
        </View>

        <StatsRow stats={d.stats} />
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

        <View style={s.actions}>
          <Button
            variant={npc.following ? 'muted' : 'primary'}
            label={npc.following ? 'Seguindo ✓' : npc.followsMe ? 'Seguir de volta' : 'Seguir'}
            onPress={() => toggleFollow(npc.id)}
            style={{ flex: 1 }}
          />
          {mutual && (
            <Button
              variant="gold"
              label={busy ? 'Em desafio' : '⚔️ Desafiar'}
              disabled={busy}
              onPress={() => router.push({ pathname: '/challenge/bot/[id]', params: { id: npc.id } })}
              style={{ flex: 1 }}
            />
          )}
        </View>
        {mutual && (
          <Button
            variant="ghost"
            label="🏟️ Desafiar para um duelo na arena"
            onPress={() => router.push({ pathname: '/duel/new', params: { opp: npc.id } })}
            style={{ alignSelf: 'stretch' }}
          />
        )}
        {npc.following && !npc.followsMe && (
          <Text style={[ui.tiny, { textAlign: 'center' }]}>Você poderá desafiar quando {npc.name} seguir você de volta.</Text>
        )}
      </LinearGradient>

      <Text style={ui.h3}>Histórico de treinos</Text>
      <WorkoutHistory logs={history} empty={`${npc.name} ainda não registrou treinos.`} />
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
  actions: { flexDirection: 'row', gap: 10, alignSelf: 'stretch', marginTop: 4 },
});
