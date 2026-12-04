import { LinearGradient } from 'expo-linear-gradient';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { C } from '@/constants/theme';
import { STYLES, type Fighter } from '@/game/battle';
import { fmt } from '@/game/logic';

/**
 * Nome, classe e barra de vida de um lutador. A barra clara "atrasada" (`chip`)
 * mostra quanto foi perdido no golpe, como em jogos de luta.
 */
export function FighterBar({
  fighter,
  hp,
  main,
  chip,
  align,
}: {
  fighter: Fighter;
  hp: number;
  main: Animated.Value;
  chip: Animated.Value;
  align: 'left' | 'right';
}) {
  const pct = hp / fighter.maxHp;
  const colors: [string, string] = pct > 0.5 ? ['#69db7c', '#2f9e44'] : pct > 0.25 ? ['#ffe066', '#f08c00'] : ['#ff8787', '#c92a2a'];
  const style = STYLES[fighter.style];
  const right = align === 'right';
  const width = (v: Animated.Value) => v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View style={[s.bar, right && { alignItems: 'flex-end' }]}>
      <View style={[s.header, right && { flexDirection: 'row-reverse' }]}>
        <Text style={s.name} numberOfLines={1}>
          {fighter.name}
        </Text>
        <Text style={s.cls}>
          {style.icon} {fighter.cls}
        </Text>
      </View>
      <View style={[s.track, right && { flexDirection: 'row-reverse' }]}>
        <Animated.View style={[s.chip, { width: width(chip) }, right ? { right: 0 } : { left: 0 }]} />
        <Animated.View style={{ width: width(main), height: '100%' }}>
          <LinearGradient colors={colors} style={StyleSheet.absoluteFill} />
          <View style={s.shine} />
        </Animated.View>
      </View>
      <Text style={s.hp}>
        {fmt(hp)} / {fmt(fighter.maxHp)} PV
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flex: 1, maxWidth: 320, backgroundColor: 'rgba(13,7,32,0.82)', borderRadius: 14, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, alignSelf: 'stretch' },
  name: { color: '#fff', fontWeight: '800', fontSize: 15, flexShrink: 1 },
  cls: { color: C.soft, fontWeight: '700', fontSize: 12 },
  track: {
    alignSelf: 'stretch',
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
    marginTop: 6,
  },
  chip: { position: 'absolute', top: 0, bottom: 0, backgroundColor: '#fff3bf' },
  shine: { position: 'absolute', left: 0, right: 0, top: 1, height: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  hp: { color: C.muted, fontSize: 12, marginTop: 3, fontVariant: ['tabular-nums'] },
});
