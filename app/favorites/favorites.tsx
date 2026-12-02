'use client';
import { useFirestoreSerializedQuery, useUser } from 'reactfire';
import { auth, db } from '../firebase';
import { FavList } from '../FavList';

export function Favorites({ uid, json }: { uid: string; json: object }) {
  const user = useUser(auth);
  // The server rendered for `uid`. Once the client knows a different user (switch or sign-out),
  // that snapshot and its listener belong to someone else: drop them until router.refresh() lands.
  // While auth is still loading, trust the server, which verified the cookie.
  if (user.status === 'success' && (user.data?.uid ?? null) !== uid) return <p>Loading…</p>;
  return <Live json={json} />;
}

function Live({ json }: { json: object }) {
  return <FavList result={useFirestoreSerializedQuery(db, json)} />;
}
