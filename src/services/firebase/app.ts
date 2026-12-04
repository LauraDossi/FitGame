import { getApp, getApps, initializeApp } from 'firebase/app';

// Lido de .env.local (variáveis EXPO_PUBLIC_ entram no app na hora do build).
const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

if (!config.apiKey || !config.projectId) {
  throw new Error('Configuração do Firebase ausente: copie .env.example para .env.local e preencha.');
}

// getApps() evita inicializar duas vezes quando o app recarrega em desenvolvimento.
export const app = getApps().length ? getApp() : initializeApp(config);
