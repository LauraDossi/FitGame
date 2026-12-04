import { getFirestore } from 'firebase/firestore';

import { app } from './app';

// Web (e scripts em Node). No celular é usado firestore.native.ts.
export const db = getFirestore(app);
