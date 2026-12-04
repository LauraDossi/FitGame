import { classForSkin, duelPoints } from '@/game/battle';
import { challengeTermsError, heroLook, heroPower, heroStats, normalizeTerms, otherOf, todaySteps } from '@/game/logic';
import type { ChallengeTerms, MapId, RealChallenge, RealDuel } from '@/game/types';
import { haptic } from '@/lib/haptics';
import { acceptRealChallenge, createRealChallenge, setRealChallengeStatus } from '@/services/challenges';
import { createRealDuel, finishRealDuel, setDuelReady, setRealDuelStatus, submitDuelMove } from '@/services/duels';
import { errorMessage, type PublicPlayer } from '@/services/shared';
import type { ActionCtx, Result } from './types';

/** Desafios e duelos contra outros jogadores (Firestore). O resultado é aplicado em usePvpSync. */
export const pvpActions = (
  { current, me, update, toast }: ActionCtx,
  { challenges, duels }: { challenges: RealChallenge[]; duels: RealDuel[] },
) => ({
  async sendRealChallenge(to: PublicPlayer, terms: ChallengeTerms, stake: number): Promise<Result> {
    const p = current();
    const uid = me();
    if (!uid) return 'Faça login de novo.';
    if (!Number.isFinite(stake) || stake < 10) return 'A aposta mínima é de 10 moedas.';
    if (stake > p.coins) return 'Moedas insuficientes para essa aposta.';
    const termsError = challengeTermsError(terms);
    if (termsError) return termsError;
    const open = challenges.some((c) => (c.status === 'pending' || c.status === 'active') && otherOf(c, uid).uid === to.uid);
    if (open) return `Você já tem um desafio com ${to.user}.`;
    update((p) => ({ ...p, coins: p.coins - stake }));
    try {
      await createRealChallenge({ from: uid, to: to.uid, fromName: p.user, toName: to.user, ...normalizeTerms(terms), stake });
      toast(`Desafio enviado para ${to.user}. Aguardando resposta.`);
      return null;
    } catch (e) {
      update((p) => ({ ...p, coins: p.coins + stake }));
      return errorMessage(e);
    }
  },

  async respondRealChallenge(c: RealChallenge, accept: boolean) {
    const uid = me();
    if (!uid) return;
    try {
      if (!accept) {
        await setRealChallengeStatus(c.id, 'declined');
        return;
      }
      if (c.stake > current().coins) {
        haptic('error');
        toast('Moedas insuficientes para cobrir a aposta.');
        return;
      }
      await acceptRealChallenge(c.id, uid, todaySteps(current()));
      update((p) => ({ ...p, coins: p.coins - c.stake }));
      haptic('success');
      toast('Desafio aceito! Ele já está na aba Missões.');
    } catch (e) {
      toast(errorMessage(e));
    }
  },

  async cancelRealChallenge(c: RealChallenge) {
    // A devolução da aposta acontece em usePvpSync, quando o documento muda de status.
    try {
      await setRealChallengeStatus(c.id, 'cancelled');
      toast('Desafio cancelado. Sua aposta voltou.');
    } catch (e) {
      toast(errorMessage(e));
    }
  },

  /** `startAt` null = agora. */
  async inviteRealDuel(to: PublicPlayer, map: MapId, startAt: number | null): Promise<Result> {
    const uid = me();
    if (!uid) return 'Faça login de novo.';
    const when = startAt ?? Date.now();
    if (when < Date.now() - 60e3) return 'Escolha um horário a partir de agora.';
    const open = duels.some((d) => ['pending', 'scheduled', 'fighting'].includes(d.status) && otherOf(d, uid).uid === to.uid);
    if (open) return `Você já tem um duelo marcado com ${to.user}.`;
    try {
      await createRealDuel({ from: uid, to: to.uid, fromName: current().user, toName: to.user, map, startAt: when });
      haptic('success');
      toast(`Duelo enviado para ${to.user}. Aguardando resposta.`);
      return null;
    } catch (e) {
      return errorMessage(e);
    }
  },

  async respondRealDuel(d: RealDuel, accept: boolean) {
    try {
      await setRealDuelStatus(d.id, accept ? 'scheduled' : 'declined');
      if (accept) toast(`Duelo com ${d.fromName} marcado!`);
    } catch (e) {
      toast(errorMessage(e));
    }
  },

  async cancelRealDuel(d: RealDuel) {
    try {
      await setRealDuelStatus(d.id, 'cancelled');
      toast('Duelo cancelado.');
    } catch (e) {
      toast(errorMessage(e));
    }
  },

  /** "Estou pronto": grava meu lutador como está agora (classe, atributos, poder, visual). */
  async readyRealDuel(d: RealDuel) {
    const uid = me();
    const p = current();
    if (!uid) return;
    const fighter = { name: p.user, cls: classForSkin(p.eq.skin), stats: heroStats(p).total, power: heroPower(p), eq: p.eq, look: heroLook(p) };
    try {
      await setDuelReady(d.id, uid, fighter);
      haptic('success');
    } catch (e) {
      toast(errorMessage(e));
    }
  },

  /** Envia o golpe do turno. false = não conseguiu gravar. */
  async sendDuelMove(d: RealDuel, round: number, moveId: string): Promise<boolean> {
    const uid = me();
    if (!uid) return false;
    try {
      await submitDuelMove(d.id, uid, round, moveId);
      return true;
    } catch (e) {
      toast(errorMessage(e));
      return false;
    }
  },

  /** Registra o vencedor de um duelo real (quem chegar primeiro vale). */
  async endRealDuel(d: RealDuel, winner: string) {
    const loser = winner === d.from ? d.to : d.from;
    const points = duelPoints(d.fighters[winner]?.power ?? 1, d.fighters[loser]?.power ?? 1);
    await finishRealDuel(d.id, winner, points).catch((e) => toast(errorMessage(e)));
  },
});
