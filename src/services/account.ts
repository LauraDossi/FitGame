import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, deleteUser, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getDoc, runTransaction, setDoc } from 'firebase/firestore';

import { DEMO_USER } from '@/game/data';
import type { Profile } from '@/game/types';
import { auth } from './firebase/auth';
import { db } from './firebase/firestore';
import { clean, errorMessage, publicOf, refs, stateOf, withTimeout } from './shared';

/* Conta: login, cadastro, saída e redefinição de senha. Devolvem a mensagem de erro, ou null se deu certo. */

/** O login é só pelo nome de usuário; o e-mail da conta é buscado em usernames/. */
export async function signIn(username: string, pass: string): Promise<string | null> {
  const name = username.trim();
  if (!name) return 'Digite seu nome de usuário.';
  if (name.includes('@')) return 'Entre com seu nome de usuário, não com o e-mail.';
  try {
    const snap = await withTimeout(getDoc(refs.username(name)));
    if (!snap.exists()) return 'Usuário ou senha incorretos.';
    await withTimeout(signInWithEmailAndPassword(auth, snap.data().email, pass));
    return null;
  } catch (e) {
    return errorMessage(e);
  }
}

/** Cria a conta no Auth e os documentos do jogador. Se o nome já foi pego, desfaz o cadastro. */
export async function signUp(user: string, email: string, pass: string, profile: Profile): Promise<string | null> {
  try {
    if ((await getDoc(refs.username(user))).exists()) return 'Esse usuário já existe.';
  } catch (e) {
    return errorMessage(e);
  }
  let cred;
  try {
    cred = await createUserWithEmailAndPassword(auth, email, pass);
  } catch (e) {
    return errorMessage(e);
  }
  const uid = cred.user.uid;
  try {
    await runTransaction(db, async (tx) => {
      const name = await tx.get(refs.username(user));
      if (name.exists()) throw new Error('taken');
      tx.set(refs.username(user), { uid, email, user });
      tx.set(refs.user(uid), clean({ ...publicOf(profile), updatedAt: Date.now() }));
      tx.set(refs.state(uid), clean(stateOf(profile)));
    });
    return null;
  } catch (e) {
    await deleteUser(cred.user).catch(() => {});
    return e instanceof Error && e.message === 'taken' ? 'Esse usuário já existe.' : errorMessage(e);
  }
}

export const signOutUser = () => signOut(auth);

/**
 * Envia o e-mail de redefinição de senha para o e-mail da conta desse nome de usuário.
 * Responde igual exista ou não a conta, para ninguém descobrir quais usuários estão cadastrados.
 */
export async function requestPasswordReset(username: string): Promise<string | null> {
  const name = username.trim();
  if (!name) return 'Digite seu nome de usuário.';
  if (name.includes('@')) return 'Digite seu nome de usuário, não o e-mail.';
  try {
    const snap = await withTimeout(getDoc(refs.username(name)));
    if (!snap.exists()) return null;
    const email: string = snap.data().email;
    // A conta de teste usa um e-mail que não é de ninguém do projeto: não manda nada para ele.
    if (email.toLowerCase() === DEMO_USER.email) return `A conta de teste não tem e-mail real. A senha dela é ${DEMO_USER.pass}.`;
    auth.languageCode = 'pt-BR';
    await withTimeout(sendPasswordResetEmail(auth, email));
    return null;
  } catch (e) {
    // "Conta não encontrada" também conta como enviado (mesmo motivo de cima).
    if (e instanceof FirebaseError && e.code === 'auth/user-not-found') return null;
    return errorMessage(e);
  }
}

/** Usado só pelo script da conta de teste. */
export const writeUsername = (user: string, uid: string, email: string) => setDoc(refs.username(user), { uid, email, user });
