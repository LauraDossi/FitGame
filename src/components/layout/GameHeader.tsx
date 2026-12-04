import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { Bar } from '@/components/ui';
import { C } from '@/constants/theme';
import { fmt, heroLook, levelInfo } from '@/game/logic';
import { useGame, useProfile } from '@/state/context';

export function GameHeader() {
  const p = useProfile();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const lv = levelInfo(p.xp);
  const { uid, realChallenges, realDuels } = useGame();
  // Convites de bots e de jogadores reais.
  const invites =
    p.invites.length +
    realChallenges.filter((c) => c.status === 'pending' && c.to === uid).length +
    realDuels.filter((d) => d.status === 'pending' && d.to === uid).length;

  return (
    <View style={[s.wrap, { paddingTop: insets.top + 10 }]}>
      <View style={s.row}>
        <Pressable onPress={() => router.navigate('/profile')} accessibilityLabel="Abrir perfil">
          <View style={s.avatar}>
            <HeroAvatar eq={p.eq} look={heroLook(p)} variant="face" size={42} />
          </View>
          <Text style={s.lvl}>Nv.{lv.level}</Text>
        </Pressable>
        <View style={{ gap: 4 }}>
          <Text style={s.name} numberOfLines={1}>
            {p.user}
          </Text>
          <View style={s.row}>
            <Bar value={lv.current / lv.needed} style={{ width: 80 }} />
            <Text style={s.xp}>
              {fmt(lv.current)}/{fmt(lv.needed)} XP
            </Text>
          </View>
        </View>
      </View>
      <View style={s.row}>
        <View style={s.coins}>
          <Text style={s.coinsText}>🪙 {fmt(p.coins)}</Text>
        </View>
        <Pressable
          onPress={() => router.push('/notifications')}
          accessibilityLabel="Convites de desafio"
          style={s.bell}>
          <Text style={{ fontSize: 17 }}>🔔</Text>
          {invites > 0 && <View style={s.badge} />}
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    backgroundColor: C.ink,
    borderBottomColor: C.line,
    borderBottomWidth: 1,
    paddingHorizontal: 18,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.pri2,
    borderWidth: 2,
    borderColor: C.soft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  lvl: {
    position: 'absolute',
    bottom: -5,
    right: -8,
    backgroundColor: C.pri,
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
    paddingHorizontal: 5,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.ink,
  },
  name: { color: C.text, fontWeight: '700', fontSize: 16, maxWidth: 150 },
  xp: { color: C.muted, fontSize: 12 },
  coins: { backgroundColor: C.panel, borderColor: C.line, borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  coinsText: { color: C.text, fontWeight: '700', fontSize: 14 },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.panel,
    borderColor: C.line,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: { position: 'absolute', top: 1, right: 1, width: 10, height: 10, borderRadius: 5, backgroundColor: '#ef4444' },
});
