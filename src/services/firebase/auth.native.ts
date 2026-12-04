import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FirebaseAuth from 'firebase/auth';
import { getAuth, initializeAuth, type Auth, type Persistence } from 'firebase/auth';

import { app } from './app';

// getReactNativePersistence só existe no build React Native do SDK e não aparece nos tipos públicos.
const { getReactNativePersistence } = FirebaseAuth as unknown as {
  getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
};

function createAuth(): Auth {
  try {
    // Guarda a sessão no aparelho: quem fez login continua logado ao reabrir o app.
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    // Ao recarregar em desenvolvimento o Auth já existe.
    return getAuth(app);
  }
}

export const auth = createAuth();
