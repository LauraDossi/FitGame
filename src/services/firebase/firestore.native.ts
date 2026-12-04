import { getFirestore, initializeFirestore, type Firestore } from 'firebase/firestore';

import { app } from './app';

function createDb(): Firestore {
  try {
    // No Android/iOS a conexão de streaming do Firestore costuma travar (principalmente em emuladores);
    // long polling usa requisições HTTP comuns e funciona em qualquer rede.
    return initializeFirestore(app, { experimentalForceLongPolling: true });
  } catch {
    // Ao recarregar em desenvolvimento o Firestore já existe.
    return getFirestore(app);
  }
}

export const db = createDb();
