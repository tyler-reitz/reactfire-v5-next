// Seed two users, 5 public recipes, per-user favorites. Writes as "owner" (bypasses rules).
const AUTH = 'http://127.0.0.1:9689';
const FS = 'http://127.0.0.1:8686/v1/projects/demo-next/databases/(default)/documents';

async function user(email) {
  const body = JSON.stringify({ email, password: 'password', returnSecureToken: true });
  const h = { 'Content-Type': 'application/json' };
  let r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake`, { method: 'POST', headers: h, body });
  if (!r.ok) r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake`, { method: 'POST', headers: h, body });
  return (await r.json()).localId;
}

export async function put(path, fields) {
  const f = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: v } : { stringValue: v }]));
  const r = await fetch(`${FS}/${path}`, { method: 'PATCH', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: f }) });
  if (!r.ok) throw new Error(await r.text());
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = await user('a@example.com');
  const b = await user('b@example.com');
  const titles = ['Cacio e Pepe', 'Oyakodon', 'Tarte Tatin', 'Shakshuka', 'Pho'];
  for (const [i, t] of titles.entries()) await put(`recipes/r${i}`, { title: t, n: i });
  await put('favorites/a1', { owner: a, title: 'A-fav: Cacio e Pepe' });
  await put('favorites/a2', { owner: a, title: 'A-fav: Oyakodon' });
  await put('favorites/b1', { owner: b, title: 'B-fav: Tarte Tatin' });
  console.log(JSON.stringify({ a, b }));
}
