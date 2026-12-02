'use client';
import { useFirestoreSerializedQuery } from 'reactfire';
import { db } from './firebase';

export function LiveList({ json }: { json: object }) {
  const { data, status, error } = useFirestoreSerializedQuery(db, json);
  return (
    <>
      {status === 'error' && <p>{error.message}</p>}
      <ul>{data.docs.map((d) => <li key={d.id}>{d.data().title}</li>)}</ul>
    </>
  );
}
