import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { ChallengeForm } from '@/components/missions/ChallengeForm';
import { Screen, styles as ui } from '@/components/ui';
import { NPC_DETAILS } from '@/game/data';
import { useProfile } from '@/state/context';

export default function BotChallengeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = useProfile();
  const router = useRouter();

  const npc = p.npcs.find((n) => n.id === id);
  if (!npc || !npc.following || !npc.followsMe)
    return (
      <Screen>
        <Text style={ui.text}>Você só pode desafiar atletas que se seguem mutuamente com você.</Text>
      </Screen>
    );

  return (
    <Screen>
      <View style={[ui.row, { gap: 12 }]}>
        {NPC_DETAILS[npc.id] ? (
          <View style={{ width: 56, height: 56, borderRadius: 28, overflow: 'hidden', backgroundColor: 'rgba(109,40,217,0.35)' }}>
            <HeroAvatar eq={NPC_DETAILS[npc.id].eq} look={NPC_DETAILS[npc.id].look} variant="face" size={56} />
          </View>
        ) : (
          <Text style={{ fontSize: 36 }}>{npc.av}</Text>
        )}
        <View>
          <Text style={ui.title}>⚔️ Desafiar {npc.name}</Text>
          <Text style={ui.small}>
            {npc.cls} · Nv. {npc.lvl}
          </Text>
        </View>
      </View>
      <ChallengeForm target={{ kind: 'bot', npc }} onSent={() => router.back()} />
    </Screen>
  );
}
