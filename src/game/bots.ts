import { mapById } from './data';
import { challengeProgress, challengeShort, DUEL_READY_WINDOW_MS, duelStage, fmt } from './logic';
import type { Challenge, Profile } from './types';

/* Atletas bot: simulados no aparelho. Funções puras que avançam desafios e duelos com o tempo. */

/** Aceita convites pendentes e encerra desafios decididos. */
export function resolveChallenges(p: Profile, now: number): { next: Profile; messages: string[] } {
  const messages: string[] = [];
  let coins = p.coins;
  const record = { ...p.record };
  const challenges: Challenge[] = [];
  for (const c of p.challenges) {
    if (c.status === 'pending') {
      if (c.startedAt > now) {
        challenges.push(c);
        continue;
      }
      messages.push(`${c.opp} aceitou seu desafio! Veja em Missões.`);
      challenges.push({ ...c, status: 'active' });
      continue;
    }
    const { mine, theirs, goal } = challengeProgress(p, c, now);
    if (mine >= goal) {
      coins += c.reward;
      record.wins++;
      messages.push(`Você venceu ${c.opp}! +${fmt(c.reward)} moedas`);
    } else if (theirs >= goal) {
      record.losses++;
      messages.push(`${c.opp} completou o desafio de ${challengeShort(c)} antes de você.`);
    } else challenges.push(c);
  }
  if (!messages.length) return { next: p, messages };
  return { next: { ...p, coins, record, challenges }, messages };
}

/** Oponente aceita convites de duelo e duelos sem confirmação expiram. */
export function resolveDuels(p: Profile, now: number): { next: Profile; messages: string[] } {
  const messages: string[] = [];
  const name = (id: string) => p.npcs.find((n) => n.id === id)?.name ?? 'O oponente';
  let changed = false;
  const duels = (p.duels ?? []).map((d) => {
    if (d.status === 'pending' && now >= d.acceptAt) {
      changed = true;
      messages.push(`${name(d.opp)} aceitou o duelo ${mapById(d.map).at}!`);
      return { ...d, status: 'scheduled' as const };
    }
    if (d.status === 'scheduled' && duelStage(d, now) === 'readyCheck' && now > d.startAt + DUEL_READY_WINDOW_MS) {
      changed = true;
      messages.push(`O duelo com ${name(d.opp)} expirou: ninguém confirmou a tempo.`);
      return { ...d, status: 'expired' as const };
    }
    return d;
  });
  return changed ? { next: { ...p, duels }, messages } : { next: p, messages };
}
