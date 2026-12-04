import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GameHeader } from '@/components/layout/GameHeader';
import { C } from '@/constants/theme';
import { claimableMissions, duelStage, realDuelStage } from '@/game/logic';
import { useGame, useProfile } from '@/state/context';

const icon = (emoji: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Text style={{ fontSize: 18, lineHeight: 22, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>;
  };

export default function TabLayout() {
  const p = useProfile();
  const insets = useSafeAreaInsets();
  const duelsToAct = (p.duels ?? []).filter((d) => {
    const stage = duelStage(d);
    return stage === 'fight' || (stage === 'readyCheck' && !d.meReady);
  }).length;
  const { uid, realChallenges, realDuels } = useGame();
  // Duelos com jogadores reais em que é a minha vez de agir.
  const realToAct = realDuels.filter((d) => {
    const stage = uid ? realDuelStage(d, uid) : 'sent';
    return stage === 'invite' || stage === 'fight' || (stage === 'readyCheck' && !d.ready?.[uid!]);
  }).length;
  const realChallengesToAct = realChallenges.filter((c) => c.status === 'active' || (c.status === 'pending' && c.to === uid)).length;
  const missionBadge = claimableMissions(p) + p.challenges.length + duelsToAct + realToAct + realChallengesToAct;

  return (
    <Tabs
      screenOptions={{
        header: () => <GameHeader />,
        tabBarActiveTintColor: C.soft,
        tabBarInactiveTintColor: C.faint,
        tabBarStyle: {
          backgroundColor: C.ink,
          borderTopColor: C.line,
          // ícone (28) + rótulo (16) + padding interno do item (10), com folga
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
        },
        tabBarLabelStyle: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
        sceneStyle: { backgroundColor: C.ink },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Herói', tabBarIcon: icon('🛡️') }} />
      <Tabs.Screen
        name="missions"
        options={{
          title: 'Missões',
          tabBarIcon: icon('📜'),
          tabBarBadge: missionBadge || undefined,
          tabBarBadgeStyle: { backgroundColor: C.pri, fontSize: 12 },
        }}
      />
      <Tabs.Screen name="shop" options={{ title: 'Loja', tabBarIcon: icon('🛒') }} />
      <Tabs.Screen name="social" options={{ title: 'Social', tabBarIcon: icon('👥') }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarIcon: icon('👤') }} />
    </Tabs>
  );
}
