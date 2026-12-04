import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';

import { mapById } from '@/game/data';
import { challengeGoal, challengeLabel, dateKey, DUEL_READY_WINDOW_MS, fmt, otherOf, realChallengeMine, todaySteps } from '@/game/logic';
import type { Profile, RealChallenge, RealDuel } from '@/game/types';
import { haptic } from '@/lib/haptics';
import { markChallengeSettled, updateChallengeProgress, watchRealChallenges, winRealChallenge } from '@/services/challenges';
import { markDuelSettled, setRealDuelStatus, watchRealDuels } from '@/services/duels';
import { getPlayer } from '@/services/players';
import { errorMessage, type PublicPlayer } from '@/services/shared';

type Args = {
  uid: string | null;
  profileRef: RefObject<Profile | null>;
  social: { following: string[]; followers: string[] };
  update: (fn: (p: Profile) => Profile) => void;
  toast: (msg: string) => void;
};

/**
 * Desafios e duelos contra jogadores reais: escuta o Firestore, avisa convites novos,
 * aplica resultados na minha conta e mantém meu progresso atualizado.
 */
export function usePvpSync({ uid, profileRef, social, update, toast }: Args) {
  const [challenges, setChallenges] = useState<RealChallenge[]>([]);
  const [duels, setDuels] = useState<RealDuel[]>([]);
  const [mutuals, setMutuals] = useState<PublicPlayer[]>([]);
  const latest = useRef({ challenges, duels });
  useEffect(() => {
    latest.current = { challenges, duels };
  }, [challenges, duels]);

  useEffect(() => {
    if (!uid) return;
    const a = watchRealChallenges(uid, setChallenges, (e) => toast(errorMessage(e)));
    const b = watchRealDuels(uid, setDuels, (e) => toast(errorMessage(e)));
    return () => {
      a();
      b();
    };
  }, [uid, toast]);

  // Perfis públicos de quem se segue comigo, para as telas de desafio e duelo.
  const mutualKey = social.following
    .filter((u) => social.followers.includes(u))
    .sort()
    .join(',');
  useEffect(() => {
    let alive = true;
    const ids = mutualKey ? mutualKey.split(',') : [];
    Promise.all(ids.map(getPlayer))
      .then((list) => {
        if (alive) setMutuals(list.filter((x): x is PublicPlayer => !!x));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [mutualKey]);

  // Avisa quando chega um convite novo (sem avisar os que já existiam ao abrir o app).
  const seenInvites = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!uid) return;
    const invites = [
      ...challenges
        .filter((c) => c.to === uid && c.status === 'pending')
        .map((c) => ({ id: c.id, text: `${c.fromName} te desafiou: ${challengeLabel(c)}!` })),
      ...duels
        .filter((d) => d.to === uid && d.status === 'pending')
        .map((d) => ({ id: d.id, text: `${d.fromName} te chamou para um duelo ${mapById(d.map).at}!` })),
    ];
    if (!seenInvites.current) {
      seenInvites.current = new Set(invites.map((i) => i.id));
      return;
    }
    for (const i of invites)
      if (!seenInvites.current.has(i.id)) {
        seenInvites.current.add(i.id);
        toast(i.text);
        haptic('success');
      }
  }, [challenges, duels, uid, toast]);

  // Aplica na MINHA conta o resultado de desafios e duelos, uma vez só (marca "settled" no documento).
  const settling = useRef(new Set<string>());
  useEffect(() => {
    const me = uid;
    if (!me) return;
    const once = (key: string, mark: () => Promise<void>, apply: () => void) => {
      if (settling.current.has(key)) return;
      settling.current.add(key);
      mark()
        .then(apply)
        .catch(() => settling.current.delete(key));
    };
    const record = (won: boolean) => (p: Profile) => ({ wins: p.record.wins + (won ? 1 : 0), losses: p.record.losses + (won ? 0 : 1) });

    for (const c of challenges) {
      if (c.settled?.[me]) continue;
      const other = otherOf(c, me).name;
      // Recusado ou cancelado: a aposta volta para quem desafiou.
      if ((c.status === 'declined' || c.status === 'cancelled') && c.from === me)
        once(
          `c${c.id}`,
          () => markChallengeSettled(c.id, me),
          () => {
            update((p) => ({ ...p, coins: p.coins + c.stake }));
            if (c.status === 'declined') toast(`${other} recusou o desafio. Sua aposta voltou.`);
          },
        );
      if (c.status === 'finished')
        once(
          `c${c.id}`,
          () => markChallengeSettled(c.id, me),
          () => {
            const won = c.winner === me;
            update((p) => ({ ...p, coins: p.coins + (won ? c.stake * 2 : 0), record: record(won)(p) }));
            toast(won ? `Você venceu ${other}! +${fmt(c.stake * 2)} moedas` : `${other} completou o desafio antes de você.`);
          },
        );
    }
    for (const d of duels) {
      if (d.settled?.[me] || d.status !== 'finished') continue;
      once(
        `d${d.id}`,
        () => markDuelSettled(d.id, me),
        () => {
          const won = d.winner === me;
          const pts = d.points ?? 0;
          update((p) => ({ ...p, powerBonus: (p.powerBonus ?? 0) + (won ? pts : -pts), record: record(won)(p) }));
        },
      );
    }
  }, [challenges, duels, uid, update, toast]);

  // A cada 10 s: atualiza meu progresso nos desafios e expira duelos sem confirmação.
  useEffect(() => {
    const me = uid;
    if (!me) return;
    const tick = () => {
      const p = profileRef.current;
      if (!p) return;
      const now = Date.now();
      for (const c of latest.current.challenges) {
        if (c.status !== 'active' || !c.startedAt) continue;
        // Quem desafiou pode estar offline quando o outro aceita: grava a base de passos na primeira vez que vê.
        const baseline = c.baseline?.[me] === undefined ? (dateKey(c.startedAt) === dateKey(now) ? todaySteps(p) : 0) : undefined;
        const view = baseline === undefined ? c : { ...c, baseline: { ...c.baseline, [me]: baseline } };
        const mine = realChallengeMine(p, view, me);
        if (mine !== c.progress?.[me] || baseline !== undefined) updateChallengeProgress(c.id, me, mine, baseline).catch(() => {});
        if (mine >= challengeGoal(c)) winRealChallenge(c.id, me).catch(() => {});
      }
      for (const d of latest.current.duels)
        if (d.status === 'scheduled' && now > d.startAt + DUEL_READY_WINDOW_MS) setRealDuelStatus(d.id, 'expired').catch(() => {});
    };
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, [uid, profileRef]);

  return useMemo(() => ({ realChallenges: challenges, realDuels: duels, mutuals }), [challenges, duels, mutuals]);
}
