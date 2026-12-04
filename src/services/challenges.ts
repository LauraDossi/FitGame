import { collection, doc, runTransaction, setDoc, updateDoc } from 'firebase/firestore';

import type { RealChallenge } from '@/game/types';
import { db } from './firebase/firestore';
import { clean, refs, watchMine } from './shared';

/* Desafios PvP entre jogadores reais (coleção challenges/). */

export async function createRealChallenge(c: Omit<RealChallenge, 'id' | 'status' | 'createdAt' | 'progress' | 'baseline' | 'settled'>) {
  const ref = doc(collection(db, 'challenges'));
  await setDoc(ref, clean({ ...c, status: 'pending', createdAt: Date.now(), progress: {}, baseline: {}, settled: {} }));
  return ref.id;
}

/** Aceita: o desafio começa agora para os dois. */
export const acceptRealChallenge = (id: string, me: string, myBaseline: number) =>
  updateDoc(refs.challenge(id), { status: 'active', startedAt: Date.now(), [`baseline.${me}`]: myBaseline });

export const setRealChallengeStatus = (id: string, status: 'declined' | 'cancelled') => updateDoc(refs.challenge(id), { status });

export const updateChallengeProgress = (id: string, me: string, value: number, baseline?: number) =>
  updateDoc(refs.challenge(id), { [`progress.${me}`]: value, ...(baseline !== undefined && { [`baseline.${me}`]: baseline }) });

/** Bateu a meta: vira vencedor só se ninguém chegou antes (transação). */
export const winRealChallenge = (id: string, me: string) =>
  runTransaction(db, async (tx) => {
    const snap = await tx.get(refs.challenge(id));
    if (snap.exists() && snap.data().status === 'active') tx.update(refs.challenge(id), { status: 'finished', winner: me });
  });

/** Marca que o resultado já foi aplicado na minha conta. */
export const markChallengeSettled = (id: string, me: string) => updateDoc(refs.challenge(id), { [`settled.${me}`]: true });

export const watchRealChallenges = (me: string, onChange: (c: RealChallenge[]) => void, onError: (e: unknown) => void) =>
  watchMine<RealChallenge>('challenges', me, onChange, onError);
