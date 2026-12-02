'use client';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import Link from 'next/link';
import { useUser } from 'reactfire';
import { auth } from './firebase';

// Seeded emulator users a@ and b@example.com, password "password".
const signIn = (who: 'a' | 'b') => signInWithEmailAndPassword(auth, `${who}@example.com`, 'password');

export function Session() {
  const user = useUser(auth);
  return (
    <nav>
      <Link href="/live">live</Link> · <Link href="/live-cached">live-cached</Link> · <Link href="/favorites">favorites</Link> ·{' '}
      <Link href="/favorites-client">favorites-client</Link> | {user.data?.email ?? 'signed out'}{' '}
      <button onClick={() => signIn('a')}>Sign in as A</button> <button onClick={() => signIn('b')}>Sign in as B</button>{' '}
      <button onClick={() => signOut(auth)}>Sign out</button>
    </nav>
  );
}
