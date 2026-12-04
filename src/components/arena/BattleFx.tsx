import { useEffect, useId, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Ellipse, Path, Polygon, RadialGradient, Stop } from 'react-native-svg';

export type Point = { x: number; y: number };

/** Como cada golpe aparece na tela: projétil que atravessa a arena ou golpe corpo a corpo. */
export const MOVE_FX: Record<string, { kind: 'projectile' | 'melee'; glyph?: string; color: string; spin?: boolean }> = {
  fogo: { kind: 'projectile', glyph: '🔥', color: '#ff922b' },
  raio: { kind: 'projectile', glyph: '⚡', color: '#ffe066' },
  golpe: { kind: 'melee', color: '#e9ecef' },
  investida: { kind: 'melee', color: '#ffd43b' },
  pancada: { kind: 'melee', color: '#ffa94d' },
  furia: { kind: 'melee', color: '#ff6b6b' },
  atordoar: { kind: 'melee', color: '#ffe066' },
  furtivo: { kind: 'melee', color: '#b197fc' },
  rajada: { kind: 'projectile', glyph: '✴️', color: '#b197fc', spin: true },
  sombras: { kind: 'melee', color: '#7048e8' },
  mordida: { kind: 'melee', color: '#fa5252' },
  morcegos: { kind: 'projectile', glyph: '🦇', color: '#862e9c' },
  drenar: { kind: 'projectile', glyph: '🩸', color: '#e03131' },
};

export type FxItem =
  | { id: number; type: 'projectile'; from: Point; to: Point; glyph: string; color: string; spin?: boolean }
  | { id: number; type: 'burst'; at: Point; color: string; big?: boolean }
  | { id: number; type: 'slash'; at: Point; color: string }
  | { id: number; type: 'sparkles'; at: Point; color: string }
  | { id: number; type: 'smoke'; at: Point };

/** Efeito ainda sem id (o id é dado ao entrar na fila). */
export type NewFx = FxItem extends infer T ? (T extends FxItem ? Omit<T, 'id'> : never) : never;

/** Duração de cada efeito (ms), para a tela saber quando seguir para o próximo. */
export const FX_MS = { projectile: 360, burst: 380, slash: 300, sparkles: 900, smoke: 650 };

/** Renderiza um efeito passageiro; ele se remove sozinho ao terminar. */
export function Fx({ item, onDone }: { item: FxItem; onDone: (id: number) => void }) {
  const [t] = useState(() => new Animated.Value(0));
  const gid = 'fx' + useId().replace(/[^A-Za-z0-9]/g, '');
  useEffect(() => {
    Animated.timing(t, {
      toValue: 1,
      duration: FX_MS[item.type],
      easing: item.type === 'projectile' ? Easing.in(Easing.quad) : Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => onDone(item.id));
  }, [t, item.id, item.type, onDone]);

  switch (item.type) {
    case 'projectile': {
      const { from, to } = item;
      const peak = Math.min(from.y, to.y) - 40;
      return (
        <Animated.View
          pointerEvents="none"
          style={[
            s.abs,
            {
              transform: [
                { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [from.x - 28, to.x - 28] }) },
                { translateY: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [from.y - 28, peak - 28, to.y - 28] }) },
                ...(item.spin ? [{ rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '900deg'] }) }] : []),
              ],
            },
          ]}>
          <View style={[s.trail, { backgroundColor: item.color }]} />
          <Text style={s.glyph}>{item.glyph}</Text>
        </Animated.View>
      );
    }
    case 'burst': {
      const size = item.big ? 190 : 130;
      return (
        <Animated.View
          pointerEvents="none"
          style={[
            s.abs,
            {
              left: item.at.x - size / 2,
              top: item.at.y - size / 2,
              opacity: t.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0.9, 0] }),
              transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1.3] }) }],
            },
          ]}>
          <Svg width={size} height={size} viewBox="-50 -50 100 100">
            <Defs>
              <RadialGradient id={gid} cx="0.5" cy="0.5" r="0.5">
                <Stop offset="0" stopColor="#fff" stopOpacity="1" />
                <Stop offset="1" stopColor={item.color} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Polygon points={starPoints(12, 48, 18)} fill={item.color} opacity={0.85} />
            <Polygon points={starPoints(8, 30, 12)} fill="#fff" opacity={0.9} />
            <Ellipse cx={0} cy={0} rx={22} ry={22} fill={`url(#${gid})`} />
          </Svg>
        </Animated.View>
      );
    }
    case 'slash':
      return (
        <Animated.View
          pointerEvents="none"
          style={[
            s.abs,
            {
              left: item.at.x - 70,
              top: item.at.y - 70,
              opacity: t.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 0] }),
              transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.15] }) }, { rotate: '-20deg' }],
            },
          ]}>
          <Svg width={140} height={140} viewBox="0 0 140 140">
            <Path d="M20 110 Q70 20 125 30" stroke={item.color} strokeWidth={9} fill="none" strokeLinecap="round" />
            <Path d="M30 120 Q80 40 130 48" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />
            <Path d="M14 96 Q60 18 110 16" stroke={item.color} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
          </Svg>
        </Animated.View>
      );
    case 'sparkles':
      return (
        <View pointerEvents="none" style={[s.abs, { left: item.at.x - 60, top: item.at.y - 20, width: 120, height: 40 }]}>
          {[-48, -26, -6, 14, 34, 52].map((dx, i) => (
            <Animated.Text
              key={dx}
              style={[
                s.spark,
                {
                  color: item.color,
                  left: 60 + dx,
                  opacity: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
                  transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [20, -70 - (i % 3) * 20] }) }],
                },
              ]}>
              ✦
            </Animated.Text>
          ))}
        </View>
      );
    case 'smoke':
      return (
        <View pointerEvents="none" style={[s.abs, { left: item.at.x - 80, top: item.at.y - 60, width: 160, height: 120 }]}>
          {[
            [40, 60, 0],
            [80, 40, 1],
            [110, 66, 2],
          ].map(([x, y, i]) => (
            <Animated.View
              key={i}
              style={[
                s.puff,
                {
                  left: x - 30,
                  top: y - 30,
                  opacity: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.85, 0] }),
                  transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.6 + i * 0.2] }) }],
                },
              ]}
            />
          ))}
        </View>
      );
  }
}

function starPoints(n: number, outer: number, inner: number) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI * i) / n;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
}

/** Brilho pulsante atrás do lutador (ataque aumentado). */
export function Aura({ color, width, height }: { color: string; width: number; height: number }) {
  const [t] = useState(() => new Animated.Value(0));
  const gid = 'au' + useId().replace(/[^A-Za-z0-9]/g, '');
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        s.abs,
        { left: -width * 0.25, top: height * 0.05, opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.9] }) },
      ]}>
      <Svg width={width * 1.5} height={height}>
        <Defs>
          <RadialGradient id={gid} cx="0.5" cy="0.55" r="0.5">
            <Stop offset="0" stopColor={color} stopOpacity="0.9" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Ellipse cx={width * 0.75} cy={height * 0.5} rx={width * 0.7} ry={height * 0.5} fill={`url(#${gid})`} />
      </Svg>
    </Animated.View>
  );
}

/** Bolha de escudo enquanto o lutador está defendendo. */
export function ShieldBubble({ width, height }: { width: number; height: number }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.spring(t, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [t]);
  return (
    <Animated.View pointerEvents="none" style={[s.abs, { left: -width * 0.2, top: 0, transform: [{ scale: t }] }]}>
      <Svg width={width * 1.4} height={height}>
        <Ellipse cx={width * 0.7} cy={height * 0.52} rx={width * 0.68} ry={height * 0.5} fill="#74c0fc" opacity={0.18} stroke="#a5d8ff" strokeWidth={3} />
        <Path
          d={`M${width * 0.25} ${height * 0.25} Q${width * 0.45} ${height * 0.08} ${width * 0.75} ${height * 0.1}`}
          stroke="#fff"
          strokeWidth={4}
          fill="none"
          opacity={0.6}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

/** Estrelas girando sobre a cabeça de quem está atordoado. */
export function StunStars({ width }: { width: number }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(t, { toValue: 1, duration: 1100, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [t]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        s.abs,
        { left: width / 2 - 36, top: -6, width: 72, height: 24, transform: [{ rotateY: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] },
      ]}>
      <Text style={s.stars}>⭐ 💫 ⭐</Text>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  abs: { position: 'absolute', left: 0, top: 0 },
  trail: { position: 'absolute', left: 4, top: 4, width: 48, height: 48, borderRadius: 24, opacity: 0.45 },
  glyph: { fontSize: 40, width: 56, height: 56, textAlign: 'center', lineHeight: 56 },
  spark: { position: 'absolute', fontSize: 18, fontWeight: '900' },
  puff: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: '#dee2e6' },
  stars: { fontSize: 16, textAlign: 'center' },
});
