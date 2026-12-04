import { Pedometer } from 'expo-sensors';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { dateKey, startOfDay } from '@/game/logic';
import type { Profile } from '@/game/types';

/**
 * Pedômetro: no iOS lê o histórico do dia; em ambos soma os passos dados com o app aberto.
 * `setAvailable(false)` quando o aparelho não tem sensor ou o jogador não deu permissão.
 */
export function usePedometer(
  user: string | undefined,
  update: (fn: (p: Profile) => Profile) => void,
  setAvailable: (v: boolean) => void,
) {
  useEffect(() => {
    if (!user) return;
    let sub: { remove: () => void } | undefined;
    let cancelled = false;
    const addSteps = (delta: number, absolute = false) =>
      update((p) => {
        const k = dateKey();
        const cur = p.steps[k] ?? 0;
        const n = absolute ? Math.max(cur, delta) : cur + delta;
        return n === cur ? p : { ...p, steps: { ...p.steps, [k]: n } };
      });
    (async () => {
      try {
        if (Platform.OS === 'web' || !(await Pedometer.isAvailableAsync())) return setAvailable(false);
        const perm = await Pedometer.requestPermissionsAsync();
        if (cancelled) return;
        if (!perm.granted) return setAvailable(false);
        setAvailable(true);
        if (Platform.OS === 'ios') {
          const { steps } = await Pedometer.getStepCountAsync(new Date(startOfDay()), new Date());
          if (!cancelled) addSteps(steps, true);
        }
        let last = 0;
        sub = Pedometer.watchStepCount(({ steps }) => {
          const delta = steps - last;
          last = steps;
          if (delta > 0) addSteps(delta);
        });
        if (cancelled) sub.remove();
      } catch {
        setAvailable(false);
      }
    })();
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, [user, update, setAvailable]);
}
