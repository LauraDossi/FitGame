import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { WorkoutHistory } from '@/components/profile/WorkoutHistory';
import { Button, Card, Screen, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { classForSkin, STYLES, styleOf } from '@/game/battle';
import { fmt, heroLook } from '@/game/logic';
import { useGame, useProfile } from '@/state/context';

export default function ProfileScreen() {
  const p = useProfile();
  const { logout, social } = useGame();
  const router = useRouter();
  const cls = classForSkin(p.eq.skin);
  // Jogadores reais (Firestore) + atletas bots.
  const following = social.following.length + p.npcs.filter((n) => n.following).length;
  const followers = social.followers.length + p.npcs.filter((n) => n.followsMe).length;

  const counters = [
    { label: 'Seguidores', value: followers },
    { label: 'Seguindo', value: following },
    { label: 'Vitórias PvP', value: p.record.wins },
  ];

  return (
    <Screen>
      <Card style={s.card}>
        <Button small variant="ghost" label="✏️ Editar" onPress={() => router.push('/customize')} style={s.edit} />
        <Button small variant="danger" label="Sair" onPress={logout} style={s.logout} />
        <View style={s.avatar}>
          <HeroAvatar eq={p.eq} look={heroLook(p)} size={200} />
        </View>
        <Text style={[ui.title, { marginTop: 8 }]}>{p.user}</Text>
        <Text style={ui.small}>
          Classe: <Text style={{ color: C.gold, fontWeight: '600' }}>{cls}</Text> · estilo {STYLES[styleOf(cls)].icon} {STYLES[styleOf(cls)].name}
        </Text>
        <View style={s.counters}>
          {counters.map((c, i) => (
            <View key={c.label} style={[s.counter, i > 0 && { borderLeftWidth: 1, borderLeftColor: C.line }]}>
              <Text style={[ui.h3, { fontSize: 18 }]}>{fmt(c.value)}</Text>
              <Text style={ui.tiny}>{c.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Text style={ui.h3}>Histórico de treinos</Text>
      <WorkoutHistory logs={p.history} empty="Nenhum treino ainda. Comece um na aba Missões!" />
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { alignItems: 'center', padding: 20, borderRadius: 24 },
  logout: { position: 'absolute', top: 14, right: 14 },
  edit: { position: 'absolute', top: 14, left: 14 },
  avatar: {
    width: 170,
    height: 210,
    borderRadius: 85,
    backgroundColor: 'rgba(109,40,217,0.25)',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 6,
  },
  counters: { flexDirection: 'row', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.line, alignSelf: 'stretch' },
  counter: { flex: 1, alignItems: 'center' },
});
