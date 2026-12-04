import { FirebaseError } from 'firebase/app';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';

import { classForSkin } from '@/game/battle';
import { heroLook, heroPower, heroStats, levelInfo } from '@/game/logic';
import type { Profile, Stats } from '@/game/types';
import { db } from './firebase/firestore';

/*
 * Estrutura no Firestore:
 *   usernames/{usuário em minúsculas}   → { uid, email, user }        (login com nome de usuário)
 *   users/{uid}                         → perfil público (PublicPlayer)
 *   users/{uid}/private/state           → resto do jogo, só o dono lê (CloudState)
 *   users/{uid}/workouts/{id}           → histórico de treinos
 *   follows/{de}_{para}                 → { from, to, at }
 *   challenges/{id}                     → desafio PvP entre dois jogadores (RealChallenge)
 *   duels/{id}                          → duelo na arena entre dois jogadores (RealDuel)
 */

/** Tudo do perfil menos o histórico, que fica em users/{uid}/workouts. */
export type CloudState = Omit<Profile, 'history'>;

/** O que os outros jogadores veem. */
export type PublicPlayer = {
  uid: string;
  user: string;
  userLower: string;
  cls: string;
  lvl: number;
  power: number;
  stats: Stats;
  eq: Profile['eq'];
  look: ReturnType<typeof heroLook>;
  wins: number;
  updatedAt: number;
};

export const refs = {
  username: (name: string) => doc(db, 'usernames', name.toLowerCase()),
  user: (uid: string) => doc(db, 'users', uid),
  state: (uid: string) => doc(db, 'users', uid, 'private', 'state'),
  workouts: (uid: string) => collection(db, 'users', uid, 'workouts'),
  follow: (from: string, to: string) => doc(db, 'follows', `${from}_${to}`),
  challenge: (id: string) => doc(db, 'challenges', id),
  duel: (id: string) => doc(db, 'duels', id),
};

/** O Firestore não aceita `undefined`; isso também tira referências compartilhadas. */
export const clean = <T>(value: T): T => JSON.parse(JSON.stringify(value));

/** Perfil público calculado a partir do perfil completo. */
export function publicOf(p: Profile): Omit<PublicPlayer, 'uid' | 'updatedAt'> {
  return {
    user: p.user,
    userLower: p.user.toLowerCase(),
    cls: classForSkin(p.eq.skin),
    lvl: levelInfo(p.xp).level,
    power: heroPower(p),
    stats: heroStats(p).total,
    eq: p.eq,
    look: heroLook(p),
    wins: p.record.wins,
  };
}

/** Parte privada do perfil, como é gravada em users/{uid}/private/state. */
export const stateOf = (p: Profile): CloudState => {
  const rest: Partial<Profile> = { ...p };
  delete rest.history;
  // Duelos antigos não precisam ficar para sempre no documento.
  return { ...(rest as CloudState), duels: p.duels?.slice(0, 20) };
};

/** Erro de quando o servidor não responde a tempo. */
class TimeoutError extends Error {}

/** Desiste depois de `ms`: assim o login nunca fica "Aguarde…" para sempre. */
export function withTimeout<T>(promise: Promise<T>, ms = 15000): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new TimeoutError()), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

/** Traduz os erros do Firebase para mensagens em português. */
export function errorMessage(e: unknown): string {
  // Mostra o erro real no terminal do Expo, para facilitar achar a causa.
  console.warn('[Firebase]', e instanceof FirebaseError ? `${e.code}: ${e.message}` : e);
  if (e instanceof TimeoutError) return 'O servidor demorou para responder. Verifique a internet e tente de novo.';
  const code = e instanceof FirebaseError ? e.code : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'Usuário ou senha incorretos.';
    case 'auth/email-already-in-use':
      return 'Esse e-mail já tem conta.';
    case 'auth/invalid-email':
      return 'Informe um e-mail válido.';
    case 'auth/weak-password':
      return 'A senha precisa ter pelo menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Espere um pouco e tente de novo.';
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'Sem conexão com a internet.';
    case 'permission-denied':
      return 'O banco de dados recusou o acesso (confira as regras do Firestore).';
    default:
      return 'Não foi possível falar com o servidor. Tente de novo.';
  }
}

/** Escuta os documentos em que eu sou quem desafiou ou quem foi desafiado. */
export function watchMine<T>(name: 'challenges' | 'duels', me: string, onChange: (items: T[]) => void, onError: (e: unknown) => void) {
  const col = collection(db, name);
  const byField: Record<'from' | 'to', T[]> = { from: [], to: [] };
  const unsubs = (['from', 'to'] as const).map((field) =>
    onSnapshot(
      query(col, where(field, '==', me)),
      (snap) => {
        byField[field] = snap.docs.map((d) => ({ ...(d.data() as object), id: d.id }) as T);
        onChange([...byField.from, ...byField.to]);
      },
      onError,
    ),
  );
  return () => unsubs.forEach((u) => u());
}
