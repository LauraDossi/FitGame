import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

import type { Side } from '@/game/battle';

/** Texto que sobe e some sobre um lutador (dano, cura, "Esquivou!"...). */
export type Float = { id: number; side: Side; text: string; color: string; big?: boolean };

export function FloatText({ id, text, color, big, onDone }: Float & { onDone: (id: number) => void }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 1000, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => onDone(id));
  }, [v, id, onDone]);
  return (
    <Animated.Text
      style={[
        s.float,
        big && { fontSize: 34 },
        { color, opacity: v.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }) },
        {
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -70] }) },
            { scale: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0.6, 1.25, 1] }) },
          ],
        },
      ]}>
      {text}
    </Animated.Text>
  );
}

const s = StyleSheet.create({
  float: {
    position: 'absolute',
    alignSelf: 'center',
    top: '22%',
    fontSize: 26,
    fontWeight: '900',
    textShadowColor: '#000',
    textShadowRadius: 6,
    textShadowOffset: { width: 0, height: 2 },
  },
});
