import { getDocs } from 'firebase/firestore';
import { cacheLife } from 'next/cache';
import { recipesQuery } from '../firebase';
import { LiveList } from '../live-list';

// Read cached by Next for an hour. The page can be stale; the resumed listener corrects it after hydration.
async function getRecipes() {
  'use cache';
  cacheLife('hours');
  return (await getDocs(recipesQuery())).toJSON();
}

export default async function LiveCached() {
  return <LiveList json={await getRecipes()} />;
}
