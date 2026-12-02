import { initializeServerApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { cookies } from 'next/headers';
import { config } from './firebase';

// Per-request app carrying the signed-in user's ID token from the cookie.
export async function getServerFirebase() {
  const token = (await cookies()).get('__session')?.value;
  const app = serverApp(token);
  const auth = getAuth(app);
  const db = getFirestore(app);
  connectAuthEmulator(auth, 'http://127.0.0.1:9689', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8686);
  await auth.authStateReady();
  return { uid: auth.currentUser?.uid ?? null, db };
}

// initializeServerApp throws synchronously on a malformed token (a tampered or truncated cookie).
// Render signed out instead of failing the page; the client's cookie sync replaces the cookie.
function serverApp(token: string | undefined) {
  try {
    return initializeServerApp(config, { authIdToken: token });
  } catch {
    return initializeServerApp(config, {});
  }
}
