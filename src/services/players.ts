import { collection, deleteDoc, doc, getCountFromServer, getDoc, getDocs, limit, onSnapshot, orderBy, query, setDoc, where } from 'firebase/firestore';

import type { Profile, WorkoutLog } from '@/game/types';
import { db } from './firebase/firestore';
import { clean, refs, stateOf, withTimeout, type CloudState, type PublicPlayer } from './shared';

/* ---------- Dados do jogador logado ---------- */

export async function loadAccount(uid: string): Promise<{ state: CloudState | null; history: WorkoutLog[]; name: string | null }> {
  const [state, pub, history] = await withTimeout(Promise.all([getDoc(refs.state(uid)), getDoc(refs.user(uid)), loadWorkouts(uid)]), 20000);
  return {
    state: state.exists() ? (state.data() as CloudState) : null,
    history,
    name: pub.exists() ? (pub.data().user as string) : null,
  };
}

export const saveState = (uid: string, p: Profile) => setDoc(refs.state(uid), clean(stateOf(p)));

export const savePublic = (uid: string, pub: Omit<PublicPlayer, 'uid' | 'updatedAt'>) =>
  setDoc(refs.user(uid), clean({ ...pub, updatedAt: Date.now() }), { merge: true });

export const saveWorkout = (uid: string, log: WorkoutLog) => setDoc(doc(refs.workouts(uid), log.id), clean(log));

export async function loadWorkouts(uid: string, max = 50): Promise<WorkoutLog[]> {
  const snap = await getDocs(query(refs.workouts(uid), orderBy('finishedAt', 'desc'), limit(max)));
  return snap.docs.map((d) => d.data() as WorkoutLog);
}

/* ---------- Outros jogadores e seguidores ---------- */

export async function listPlayers(): Promise<PublicPlayer[]> {
  const snap = await getDocs(query(collection(db, 'users'), orderBy('userLower'), limit(200)));
  return snap.docs.map((d) => ({ ...(d.data() as Omit<PublicPlayer, 'uid'>), uid: d.id }));
}

export async function getPlayer(uid: string): Promise<PublicPlayer | null> {
  const snap = await getDoc(refs.user(uid));
  return snap.exists() ? { ...(snap.data() as Omit<PublicPlayer, 'uid'>), uid } : null;
}

export async function followCounts(uid: string) {
  const follows = collection(db, 'follows');
  const [followers, following] = await Promise.all([
    getCountFromServer(query(follows, where('to', '==', uid))),
    getCountFromServer(query(follows, where('from', '==', uid))),
  ]);
  return { followers: followers.data().count, following: following.data().count };
}

/** Acompanha em tempo real quem eu sigo e quem me segue. */
export function watchFollows(uid: string, onChange: (s: { following: string[]; followers: string[] }) => void, onError: (e: unknown) => void) {
  const follows = collection(db, 'follows');
  let following: string[] = [];
  let followers: string[] = [];
  const a = onSnapshot(
    query(follows, where('from', '==', uid)),
    (snap) => {
      following = snap.docs.map((d) => d.data().to as string);
      onChange({ following, followers });
    },
    onError,
  );
  const b = onSnapshot(
    query(follows, where('to', '==', uid)),
    (snap) => {
      followers = snap.docs.map((d) => d.data().from as string);
      onChange({ following, followers });
    },
    onError,
  );
  return () => {
    a();
    b();
  };
}

export const followPlayer = (from: string, to: string) => setDoc(refs.follow(from, to), { from, to, at: Date.now() });
export const unfollowPlayer = (from: string, to: string) => deleteDoc(refs.follow(from, to));
