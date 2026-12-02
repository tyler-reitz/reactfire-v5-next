'use client';
import { onIdTokenChanged } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { auth } from '../firebase';

// Mirrors the client ID token into a cookie, then re-renders the server tree as that user.
export function AuthCookieSync() {
  const router = useRouter();
  useEffect(
    () =>
      onIdTokenChanged(auth, async (user) => {
        const next = user ? await user.getIdToken() : '';
        const prev = document.cookie.match(/(?:^|; )__session=([^;]*)/)?.[1] ?? '';
        if (next === prev) return;
        document.cookie = user ? `__session=${next}; path=/; SameSite=Lax` : '__session=; path=/; max-age=0';
        router.refresh();
      }),
    [router]
  );
  return null;
}
