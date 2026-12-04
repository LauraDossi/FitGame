import { getAuth } from 'firebase/auth';

import { app } from './app';

// Web (e scripts em Node): o navegador já guarda a sessão sozinho.
// No celular é usado auth.native.ts.
export const auth = getAuth(app);
