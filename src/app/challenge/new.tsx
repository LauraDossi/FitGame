import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { ChallengeForm, type ChallengeTarget } from '@/components/missions/ChallengeForm';
import { Button, Empty, Screen, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { NPC_DETAILS } from '@/game/data';
import { fmt, npcPower, otherOf } from '@/game/logic';
import { useGame, useProfile } from '@/state/context';

type Option = { key: string; target: ChallengeTarget; name: string; power: number; busy: boolean; avatar: React.ReactNode; bot: boolean };

/** "Desafiar": escolhe o oponente (jogador real ou bot) e depois o desafio. `?player=uid` já vem selecionado. */
export default function NewChallengeScreen() {
  const { player } = useLocalSearchParams<{ player?: string }>();
  const p = useProfile();
  const { uid, mutuals, realChallenges } = useGame();
  const router = useRouter();

  const options: Option[] = [
    ...mutuals.map((u) => ({
      key: `r:${u.uid}`,
      target: { kind: 'real', player: u } as const,
      name: u.user,
      power: u.power,
      busy: realChallenges.some((c) => (c.status === 'pending' || c.status === 'active') && !!uid && otherOf(c, uid).uid === u.uid),
      avatar: <HeroAvatar eq={u.eq} look={u.look} variant="face" size={52} />,
      bot: false,
    })),
    ...p.npcs
      .filter((n) => n.following && n.followsMe)
      .map((n) => ({
        key: `b:${n.id}`,
        target: { kind: 'bot', npc: n } as const,
        name: n.name,
        power: npcPower(n),
        busy: p.challenges.some((c) => c.opp === n.name),
        avatar: NPC_DETAILS[n.id] ? <HeroAvatar eq={NPC_DETAILS[n.id].eq} look={NPC_DETAILS[n.id].look} variant="face" size={52} /> : null,
        bot: true,
      })),
  ];
  const [selected, setSelected] = useState(player ? `r:${player}` : options.find((o) => !o.busy)?.key);
  const current = options.find((o) => o.key === selected && !o.busy);

  if (!options.length)
    return (
      <Screen>
        <Empty>Para desafiar alguém, siga um jogador ou atleta na aba Social. Quando vocês se seguirem, ele aparece aqui.</Empty>
        <Button label="Ir para a aba Social" onPress={() => router.navigate('/social')} />
      </Screen>
    );

  return (
    <Screen>
      <Text style={ui.h3}>Com quem?</Text>
      <View style={s.row}>
        {options.map((o) => (
          <Pressable
            key={o.key}
            disabled={o.busy}
            onPress={() => setSelected(o.key)}
            accessibilityLabel={`Oponente ${o.name}`}
            accessibilityState={{ selected: selected === o.key, disabled: o.busy }}
            style={[s.opp, selected === o.key && s.selected, o.busy && { opacity: 0.45 }]}>
            <View style={s.face}>{o.avatar}</View>
            <Text style={s.name} numberOfLines={1}>
              {o.name}
            </Text>
            <Text style={s.power}>{o.busy ? 'Em desafio' : `⚡ ${fmt(o.power)}`}</Text>
            <Text style={[s.kind, !o.bot && { color: '#69db7c' }]}>{o.bot ? 'Bot' : 'Jogador'}</Text>
          </Pressable>
        ))}
      </View>
      {current ? (
        <ChallengeForm key={current.key} target={current.target} onSent={() => router.back()} />
      ) : (
        <Empty>Escolha um oponente que ainda não esteja em desafio com você.</Empty>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  selected: { borderColor: C.soft, borderWidth: 3 },
  opp: { width: 104, alignItems: 'center', gap: 2, padding: 8, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.panel },
  face: { width: 52, height: 52, borderRadius: 26, overflow: 'hidden', backgroundColor: 'rgba(109,40,217,0.35)' },
  name: { color: C.text, fontSize: 12, fontWeight: '700' },
  power: { color: C.gold, fontSize: 12, fontWeight: '700' },
  kind: { color: '#a5d8ff', fontSize: 11, fontWeight: '700' },
});
