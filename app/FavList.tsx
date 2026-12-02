import type { QuerySnapshot } from 'firebase/firestore';

type Result = { status: string; data?: QuerySnapshot | undefined; error?: Error | undefined };

export function FavList({ result }: { result: Result }) {
  if (result.status === 'loading') return <p>Loading…</p>;
  return (
    <>
      {result.status === 'error' && <p>{result.error?.message}</p>}
      <ul>{result.data?.docs.map((d) => <li key={d.id}>{d.data().title}</li>)}</ul>
    </>
  );
}
