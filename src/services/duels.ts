import { collection, doc, runTransaction, setDoc, updateDoc } from 'firebase/firestore';

import type { FighterInput, MapId, RealDuel } from '@/game/types';
import { db } from './firebase/firestore';
import { clean, refs, watchMine } from './shared';

/* Duelos na arena entre jogadores reais (coleção duels/). */

export async function createRealDuel(d: { from: string; to: string; fromName: string; toName: string; map: MapId; startAt: number }) {
  const ref = doc(collection(db, 'duels'));
  await setDoc(
    ref,
    clean({ ...d, status: 'pending', createdAt: Date.now(), seed: Math.floor(Math.random() * 2 ** 31), ready: {}, fighters: {}, moves: {}, settled: {} }),
  );
  return ref.id;
}

export const setRealDuelStatus = (id: string, status: 'scheduled' | 'declined' | 'cancelled' | 'expired') =>
  updateDoc(refs.duel(id), { status });

/** "Estou pronto": grava meu lutador e, se o outro já estava pronto, começa a luta. */
export const setDuelReady = (id: string, me: string, fighter: FighterInput) =>
  runTransaction(db, async (tx) => {
    const snap = await tx.get(refs.duel(id));
    if (!snap.exists()) return;
    const d = snap.data() as RealDuel;
    if (d.status !== 'scheduled') return;
    const bothReady = Object.keys(d.ready ?? {}).some((uid) => uid !== me && d.ready[uid]);
    tx.update(refs.duel(id), { [`ready.${me}`]: true, [`fighters.${me}`]: clean(fighter), ...(bothReady && { status: 'fighting' }) });
  });

/** Golpe escolhido no turno `round`. */
export const submitDuelMove = (id: string, me: string, round: number, moveId: string) =>
  updateDoc(refs.duel(id), { [`moves.r${round}.${me}`]: moveId });

/** Encerra a luta com um vencedor (só o primeiro registro vale). */
export const finishRealDuel = (id: string, winner: string, points: number) =>
  runTransaction(db, async (tx) => {
    const snap = await tx.get(refs.duel(id));
    if (snap.exists() && snap.data().status === 'fighting') tx.update(refs.duel(id), { status: 'finished', winner, points });
  });

/** Marca que o resultado já foi aplicado na minha conta. */
export const markDuelSettled = (id: string, me: string) => updateDoc(refs.duel(id), { [`settled.${me}`]: true });

export const watchRealDuels = (me: string, onChange: (d: RealDuel[]) => void, onError: (e: unknown) => void) =>
  watchMine<RealDuel>('duels', me, onChange, onError);
