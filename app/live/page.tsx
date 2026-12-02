import { getDocs } from 'firebase/firestore';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { recipesQuery } from '../firebase';
import { LiveList } from '../live-list';

// Read at request time. Cache Components requires request-time data under <Suspense>.
export default function Live() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <LiveData />
    </Suspense>
  );
}

async function LiveData() {
  // Without this, Next tries to prerender the read and the build fails with an unstable `new Date()` error.
  await connection();
  const json = (await getDocs(recipesQuery())).toJSON();
  return <LiveList json={json} />;
}
