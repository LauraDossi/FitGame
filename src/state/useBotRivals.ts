import { useEffect, type RefObject } from 'react';

import { resolveChallenges, resolveDuels } from '@/game/bots';
import type { Profile } from '@/game/types';
import { haptic } from '@/lib/haptics';

/** A cada segundo avança os desafios e duelos contra os atletas bot e avisa o que mudou. */
export function useBotRivals(
  user: string | undefined,
  profileRef: RefObject<Profile | null>,
  setProfile: (p: Profile) => void,
  toast: (msg: string) => void,
) {
  useEffect(() => {
    if (!user) return;
    const id = setInterval(() => {
      const p = profileRef.current;
      if (!p) return;
      const now = Date.now();
      const a = resolveChallenges(p, now);
      const b = resolveDuels(a.next, now);
      if (b.next !== p) {
        setProfile(b.next);
        toast([...a.messages, ...b.messages].join('\n'));
        haptic('success');
      }
    }, 1000);
    return () => clearInterval(id);
  }, [user, profileRef, setProfile, toast]);
}
