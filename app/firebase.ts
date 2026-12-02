import { getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { collection, connectFirestoreEmulator, getFirestore, orderBy, query, where, type Firestore } from 'firebase/firestore';

export const config = { apiKey: 'fake', projectId: 'demo-next', authDomain: 'demo-next.firebaseapp.com' };
const fresh = getApps().length === 0;
export const app = fresh ? initializeApp(config) : getApps()[0];
export const auth = getAuth(app);
export const db = getFirestore(app);
if (fresh) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9689', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8686);
}

export const recipesQuery = (d: Firestore = db) => query(collection(d, 'recipes'), orderBy('n'));
export const favoritesQuery = (uid: string, d: Firestore = db) => query(collection(d, 'favorites'), where('owner', '==', uid));
