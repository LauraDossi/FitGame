import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ArenaBackground } from '@/components/arena/Arena';
import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { Button, Empty, Screen, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { duelPoints } from '@/game/battle';
import { MAPS, NPC_DETAILS } from '@/game/data';
import { fmt, heroPower, npcPower } from '@/game/logic';
import type { MapId } from '@/game/types';
import { useNow } from '@/hooks/useNow';
import { haptic } from '@/lib/haptics';
import type { PublicPlayer } from '@/services/shared';
import { useGame, useProfile } from '@/state/context';

const STEP = 5 * 60e3;
const roundUp = (t: number) => Math.ceil(t / STEP) * STEP;
const hhmm = (t: number) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** Oponente possível: jogador real (key "r:uid") ou atleta bot (key "b:id"). */
type Opponent = { key: string; name: string; power: number; avatar: ReactNode; bot?: string; player?: PublicPlayer };

export default function NewDuelScreen() {
  const params = useLocalSearchParams<{ opp?: string; player?: string }>();
  const p = useProfile();
  const { createDuel, inviteRealDuel, mutuals: players } = useGame();
  const router = useRouter();
  const now = useNow(15000);
  const mutuals: Opponent[] = [
    ...players.map((u) => ({
      key: `r:${u.uid}`,
      name: u.user,
      power: u.power,
      avatar: <HeroAvatar eq={u.eq} look={u.look} variant="face" size={52} />,
      player: u,
    })),
    ...p.npcs
      .filter((n) => n.following && n.followsMe)
      .map((n) => ({
        key: `b:${n.id}`,
        name: n.name,
        power: npcPower(n),
        avatar: NPC_DETAILS[n.id] ? <HeroAvatar eq={NPC_DETAILS[n.id].eq} look={NPC_DETAILS[n.id].look} variant="face" size={52} /> : null,
        bot: n.id,
      })),
  ];
  const initial = params.player ? `r:${params.player}` : params.opp ? `b:${params.opp}` : undefined;
  const [opp, setOpp] = useState(initial && mutuals.some((o) => o.key === initial) ? initial : mutuals[0]?.key);
  const [map, setMap] = useState<MapId>('castelo');
  // null = "agora"; senão, horário escolhido em passos de 5 min.
  const [at, setAt] = useState<number | null>(null);
  const [error, setError] = useState('');

  if (!mutuals.length)
    return (
      <Screen>
        <Empty>Para duelar, siga alguém na aba Social que também siga você.</Empty>
      </Screen>
    );

  // A partir de "Agora", o primeiro passo vai para o próximo horário redondo (múltiplo de 5 min).
  const shift = (ms: number) => {
    const next = at === null ? roundUp(now + ms) : at + ms;
    setAt(next <= now ? null : Math.min(next, now + 24 * 3600e3));
  };
  const npc = mutuals.find((o) => o.key === opp) ?? mutuals[0];
  const mine = heroPower(p);
  const theirs = npc.power;

  const send = async () => {
    const err = npc.player ? await inviteRealDuel(npc.player, map, at) : createDuel(npc.bot!, map, at);
    if (err) {
      haptic('error');
      return setError(err);
    }
    router.back();
  };

  return (
    <Screen>
      <Text style={ui.h3}>Oponente</Text>
      <View style={s.row}>
        {mutuals.map((n) => (
          <Pressable
            key={n.key}
            onPress={() => setOpp(n.key)}
            accessibilityLabel={`Oponente ${n.name}`}
            accessibilityState={{ selected: opp === n.key }}
            style={[s.opp, opp === n.key && s.selected]}>
            <View style={s.face}>{n.avatar}</View>
            <Text style={s.oppName} numberOfLines={1}>
              {n.name}
            </Text>
            <Text style={s.oppPower}>⚡ {fmt(n.power)}</Text>
            <Text style={[s.oppKind, n.player && { color: '#69db7c' }]}>{n.player ? 'Jogador' : 'Bot'}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={ui.h3}>Mapa</Text>
      <View style={s.maps}>
        {MAPS.map((m) => (
          <Pressable
            key={m.id}
            onPress={() => setMap(m.id)}
            accessibilityLabel={`Mapa ${m.name}`}
            accessibilityState={{ selected: map === m.id }}
            style={[s.map, map === m.id && s.selected]}>
            <ArenaBackground map={m.id} style={StyleSheet.absoluteFill} />
            <Text style={s.mapName}>
              {m.icon} {m.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={ui.h3}>Horário da luta</Text>
      <View style={s.timeBox}>
        <Button small variant="muted" label="−1 h" onPress={() => shift(-3600e3)} />
        <Button small variant="muted" label="−5" onPress={() => shift(-STEP)} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={s.time}>{at === null ? 'Agora' : hhmm(at)}</Text>
          <Text style={ui.tiny}>{at === null ? 'assim que aceitar' : new Date(at).toDateString() === new Date(now).toDateString() ? 'hoje' : 'amanhã'}</Text>
        </View>
        <Button small variant="muted" label="+5" onPress={() => shift(STEP)} />
        <Button small variant="muted" label="+1 h" onPress={() => shift(3600e3)} />
      </View>
      <Text style={ui.tiny}>No horário, os dois precisam confirmar que estão prontos para a luta começar.</Text>

      <View style={s.stakes}>
        <Text style={ui.small}>
          Seu poder <Text style={{ color: C.text, fontWeight: '700' }}>{fmt(mine)}</Text> · {npc.name}{' '}
          <Text style={{ color: C.text, fontWeight: '700' }}>{fmt(theirs)}</Text>
        </Text>
        <Text style={[ui.small, { marginTop: 4 }]}>
          Se vencer: <Text style={s.win}>+{duelPoints(mine, theirs)} de poder</Text> · Se perder:{' '}
          <Text style={s.lose}>−{duelPoints(theirs, mine)} de poder</Text>
        </Text>
      </View>

      {error ? <Text style={{ color: C.red, fontSize: 14 }}>{error}</Text> : null}
      <Button label="⚔️ Enviar desafio de duelo" onPress={send} />
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  selected: { borderColor: C.soft, borderWidth: 3 },
  opp: {
    width: 104,
    alignItems: 'center',
    gap: 2,
    padding: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.panel,
  },
  face: { width: 52, height: 52, borderRadius: 26, overflow: 'hidden', backgroundColor: 'rgba(109,40,217,0.35)' },
  oppName: { color: C.text, fontSize: 12, fontWeight: '700' },
  oppPower: { color: C.gold, fontSize: 12, fontWeight: '700' },
  oppKind: { color: '#a5d8ff', fontSize: 11, fontWeight: '700' },
  maps: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  map: {
    flexBasis: '47%',
    flexGrow: 1,
    height: 96,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  mapName: { color: '#fff', fontWeight: '800', fontSize: 15, padding: 8, backgroundColor: 'rgba(0,0,0,0.45)' },
  timeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.panel,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.line,
    padding: 10,
  },
  time: { color: C.text, fontSize: 24, fontWeight: '800', fontVariant: ['tabular-nums'] },
  stakes: { backgroundColor: 'rgba(251,191,36,0.1)', borderColor: 'rgba(251,191,36,0.35)', borderWidth: 1, borderRadius: 14, padding: 12 },
  win: { color: '#69db7c', fontWeight: '800' },
  lose: { color: C.red, fontWeight: '800' },
});
