/**
 * Cria (ou recria) a conta de teste GuerreiroFit / 123456 no Firebase.
 * Uso: npm run seed:demo
 *
 * Rodar de novo zera o progresso da conta de teste (moedas, itens, missões...),
 * mas mantém os treinos e seguidores que já existem.
 */
import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { terminate } from 'firebase/firestore';

import { DEMO_USER, demoProfile } from '@/game/data';
import { writeUsername } from '@/services/account';
import { auth } from '@/services/firebase/auth';
import { db } from '@/services/firebase/firestore';
import { savePublic, saveState, saveWorkout } from '@/services/players';
import { publicOf } from '@/services/shared';

/** Ignora "permissão negada" de documentos que já existem (as regras não deixam sobrescrever). */
const unlessExists = (p: Promise<unknown>) =>
  p.catch((e) => {
    if (!(e instanceof FirebaseError && e.code === 'permission-denied')) throw e;
  });

async function main() {
  let uid: string;
  try {
    uid = (await createUserWithEmailAndPassword(auth, DEMO_USER.email, DEMO_USER.pass)).user.uid;
    console.log('Conta de teste criada no Firebase Auth.');
  } catch (e) {
    if (!(e instanceof FirebaseError && e.code === 'auth/email-already-in-use')) throw e;
    uid = (await signInWithEmailAndPassword(auth, DEMO_USER.email, DEMO_USER.pass)).user.uid;
    console.log('Conta de teste já existia; atualizando os dados.');
  }

  const profile = demoProfile();
  await unlessExists(writeUsername(DEMO_USER.user, uid, DEMO_USER.email));
  await saveState(uid, profile);
  await savePublic(uid, publicOf(profile));
  for (const log of profile.history) await unlessExists(saveWorkout(uid, log));
  console.log(`Pronto: ${DEMO_USER.user} / ${DEMO_USER.pass} (uid ${uid}).`);
}

main()
  .catch((e) => console.error('Falhou:', e instanceof FirebaseError ? `${e.code} — ${e.message}` : e))
  .finally(async () => {
    await signOut(auth).catch(() => {});
    await terminate(db);
  });
