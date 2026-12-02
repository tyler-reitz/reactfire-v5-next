import { getDocs } from 'firebase/firestore';
import { favoritesQuery } from '../firebase';
import { getServerFirebase } from '../server-firebase';
import { AuthCookieSync } from './cookie-sync';
import { Favorites } from './favorites';

// Blocks on the server instead of streaming a fallback, so a signed-in reload has data in the
// first frame. Under Suspense it shows one fallback frame first.
export const instant = false;

// Server reads as the cookie's user; the component resumes a listener from that snapshot.
export default async function Page() {
  const { uid, db } = await getServerFirebase();
  const json = uid ? (await getDocs(favoritesQuery(uid, db))).toJSON() : null;
  return (
    <>
      <AuthCookieSync />
      {!uid || !json ? <p>Signed out</p> : <Favorites uid={uid} json={json} />}
    </>
  );
}
