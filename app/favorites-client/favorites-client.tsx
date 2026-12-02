'use client';
import { useFirestoreCollection, useUser } from 'reactfire';
import { auth, favoritesQuery } from '../firebase';
import { FavList } from '../FavList';

// No server data: the client signs in, then listens.
export function FavoritesClient() {
  const user = useUser(auth);
  if (user.status === 'loading') return <p>Checking sign-in…</p>;
  const uid = user.data?.uid;
  if (!uid) return <p>Signed out</p>;
  return <Favorites uid={uid} />;
}

function Favorites({ uid }: { uid: string }) {
  return <FavList result={useFirestoreCollection(favoritesQuery(uid))} />;
}
