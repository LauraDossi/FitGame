import { duelPoints } from '@/game/battle';
import { ACCEPT_DELAY_MS, challengeTermsError, dateKey, duelStage, heroPower, normalizeTerms, npcPower, uid } from '@/game/logic';
import type { Challenge, ChallengeTerms, MapId } from '@/game/types';
import { haptic } from '@/lib/haptics';
import type { ActionCtx, Result } from './types';

/** Seguir, desafiar e duelar com os atletas bot (simulados no aparelho). */
export const botActions = ({ current, update, toast }: ActionCtx) => ({
  toggleFollow(npcId: string) {
    const bot = current().npcs.find((n) => n.id === npcId);
    if (!bot) return;
    update((p) => ({ ...p, npcs: p.npcs.map((n) => (n.id === npcId ? { ...n, following: !n.following } : n)) }));
    haptic();
    // Bots seguem de volta: assim uma conta nova também consegue desafiar e duelar.
    if (!bot.following && !bot.followsMe)
      setTimeout(() => {
        update((p) => ({ ...p, npcs: p.npcs.map((n) => (n.id === npcId ? { ...n, followsMe: true } : n)) }));
        toast(`${bot.name} seguiu você de volta!`);
      }, 2500);
  },

  sendChallenge(opp: string, terms: ChallengeTerms, stake: number): Result {
    const p = current();
    if (!Number.isFinite(stake) || stake < 10) return 'A aposta mínima é de 10 moedas.';
    if (stake > p.coins) return 'Moedas insuficientes para essa aposta.';
    if (p.challenges.some((c) => c.opp === opp)) return `Você já tem um desafio com ${opp}.`;
    const termsError = challengeTermsError(terms);
    if (termsError) return termsError;
    const t = normalizeTerms(terms);
    const c: Challenge = {
      id: uid(),
      opp,
      ...t,
      stake,
      reward: stake * 2,
      status: 'pending',
      startedAt: Date.now() + ACCEPT_DELAY_MS,
      baselineSteps: p.steps[dateKey()] ?? 0,
      oppSpeed: 0.7 + Math.random() * 0.4,
      oppHeadStart: t.type === 'bench' ? 0.5 + Math.random() * 0.2 : 0,
    };
    update((p) => ({ ...p, coins: p.coins - stake, challenges: [...p.challenges, c] }));
    toast(`Desafio enviado para ${opp}. Aguardando resposta.`);
    return null;
  },

  acceptInvite(id: string) {
    const p = current();
    const inv = p.invites.find((i) => i.id === id);
    if (!inv) return;
    if (inv.stake > p.coins) {
      haptic('error');
      return toast('Moedas insuficientes para cobrir a aposta.');
    }
    const c: Challenge = {
      id: uid(),
      opp: inv.from,
      ...normalizeTerms(inv),
      stake: inv.stake,
      reward: inv.stake * 2,
      status: 'active',
      startedAt: Date.now(),
      baselineSteps: p.steps[dateKey()] ?? 0,
      oppSpeed: 0.7 + Math.random() * 0.4,
      oppHeadStart: inv.type === 'bench' ? 0.6 : 0,
    };
    update((p) => ({
      ...p,
      coins: p.coins - inv.stake,
      invites: p.invites.filter((i) => i.id !== id),
      challenges: [...p.challenges, c],
    }));
    haptic('success');
    toast('Desafio aceito! Ele já está na aba Missões.');
  },

  declineInvite(id: string) {
    update((p) => ({ ...p, invites: p.invites.filter((i) => i.id !== id) }));
  },

  /** `startAt` null = agora. */
  createDuel(oppId: string, map: MapId, startAt: number | null): Result {
    const when = startAt ?? Date.now();
    const p = current();
    const npc = p.npcs.find((n) => n.id === oppId);
    if (!npc || !npc.following || !npc.followsMe) return 'Só dá para duelar com quem vocês se seguem.';
    const open = (p.duels ?? []).some((d) => d.opp === oppId && (d.status === 'pending' || d.status === 'scheduled'));
    if (open) return `Você já tem um duelo marcado com ${npc.name}.`;
    if (when < Date.now() - 60e3) return 'Escolha um horário a partir de agora.';
    const duel = {
      id: uid(),
      opp: oppId,
      map,
      startAt: when,
      acceptAt: Date.now() + 3000,
      // O oponente confirma alguns segundos depois do horário combinado.
      oppReadyAt: Math.max(when, Date.now() + 3000) + 3000 + Math.random() * 7000,
      meReady: false,
      status: 'pending' as const,
    };
    update((p) => ({ ...p, duels: [duel, ...(p.duels ?? [])] }));
    haptic('success');
    toast(`Duelo enviado para ${npc.name}. Aguardando resposta.`);
    return null;
  },

  cancelDuel(id: string) {
    update((p) => ({ ...p, duels: (p.duels ?? []).filter((d) => d.id !== id) }));
    toast('Duelo cancelado.');
  },

  setDuelReady(id: string) {
    const d = current().duels?.find((x) => x.id === id);
    if (!d || duelStage(d) !== 'readyCheck') return;
    update((p) => ({ ...p, duels: (p.duels ?? []).map((x) => (x.id === id ? { ...x, meReady: true } : x)) }));
    haptic('success');
  },

  /** Registra o resultado da luta e move os pontos de poder. Devolve os pontos ganhos/perdidos. */
  finishDuel(id: string, won: boolean): number {
    const p = current();
    const d = p.duels?.find((x) => x.id === id);
    const npc = d && p.npcs.find((n) => n.id === d.opp);
    if (!d || !npc || d.status === 'finished') return 0;
    const mine = heroPower(p);
    const theirs = npcPower(npc);
    const points = won ? duelPoints(mine, theirs) : duelPoints(theirs, mine);
    const delta = won ? points : -points;
    update((p) => ({
      ...p,
      powerBonus: (p.powerBonus ?? 0) + delta,
      record: { wins: p.record.wins + (won ? 1 : 0), losses: p.record.losses + (won ? 0 : 1) },
      npcs: p.npcs.map((n) => (n.id === npc.id ? { ...n, powerBonus: (n.powerBonus ?? 0) - delta } : n)),
      duels: (p.duels ?? []).map((x) => (x.id === id ? { ...x, status: 'finished' as const, result: { won, points, at: Date.now() } } : x)),
    }));
    haptic(won ? 'success' : 'error');
    return points;
  },
});
