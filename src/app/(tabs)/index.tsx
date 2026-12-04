import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { GearChip } from '@/components/avatar/GearChip';
import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { StatsRow } from '@/components/profile/WorkoutHistory';
import { Button, Card, Screen, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { calories, equippedItems, fmt, heroLook, heroPower, heroStats, todaySteps } from '@/game/logic';
import { useGame, useProfile } from '@/state/context';

export default function HeroScreen() {
  const p = useProfile();
  const { stepsAvailable } = useGame();
  const router = useRouter();
  const { total, today } = heroStats(p);
  const gear = equippedItems(p).filter((i) => i.slot !== 'skin');

  return (
    <Screen>
      <LinearGradient colors={['rgba(109,40,217,0.35)', C.panel]} style={s.hero}>
        <View style={s.topRow}>
          <Button small variant="ghost" label="✏️ Aparência" onPress={() => router.push('/customize')} />
          <View style={s.power}>
            <Text style={{ color: C.text, fontSize: 14 }}>
              Poder <Text style={{ fontWeight: '800' }}>{fmt(heroPower(p))}</Text>
            </Text>
          </View>
        </View>
        <View style={s.glow} />
        <View style={s.avatar}>
          <HeroAvatar eq={p.eq} look={heroLook(p)} size={280} />
        </View>
        <View style={s.gear}>
          {gear.length ? (
            gear.map((i) => (
              <GearChip key={i.id} item={i} />
            ))
          ) : (
            <Text style={ui.small}>Nenhum item equipado. Visite a loja.</Text>
          )}
        </View>
        <View style={s.stats}>
          <StatsRow stats={total} plus={today} />
        </View>
      </LinearGradient>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Card style={{ flex: 1 }}>
          <Text style={ui.small}>👟 Passos hoje</Text>
          {stepsAvailable === false ? (
            <Text style={[ui.tiny, { marginTop: 4 }]}>Pedômetro indisponível neste aparelho</Text>
          ) : (
            <Text style={s.big}>
              {fmt(todaySteps(p))} <Text style={ui.small}>/10 mil</Text>
            </Text>
          )}
        </Card>
        <Card style={{ flex: 1 }}>
          <Text style={ui.small}>🔥 Calorias</Text>
          <Text style={s.big}>{fmt(calories(p))} kcal</Text>
        </Card>
      </View>

      <LinearGradient colors={[C.pri2, C.pri]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.cta}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 17 }}>
            {p.workout ? 'Treino em andamento' : 'Pronto para treinar?'}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>
            {p.workout ? 'Continue de onde parou.' : 'Registre suas séries e suba de nível.'}
          </Text>
        </View>
        <Button
          small
          variant="muted"
          label={p.workout ? 'Continuar' : 'Começar'}
          style={{ borderRadius: 12 }}
          textStyle={{ color: '#fff' }}
          onPress={() => router.push(p.workout ? '/workout' : '/missions')}
        />
      </LinearGradient>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { borderRadius: 24, borderWidth: 1, borderColor: C.line, padding: 20, alignItems: 'center', overflow: 'hidden' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', alignSelf: 'stretch' },
  power: {
    backgroundColor: 'rgba(13,7,32,0.7)',
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  glow: { position: 'absolute', top: 90, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(139,92,246,0.18)' },
  avatar: { marginTop: 8 },
  gear: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12, marginBottom: 16 },
  stats: { borderTopColor: C.line, borderTopWidth: 1, paddingTop: 12, alignSelf: 'stretch' },
  big: { color: C.text, fontSize: 18, fontWeight: '800', marginTop: 4 },
  cta: { borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
