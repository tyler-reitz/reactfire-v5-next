# Realtime Firestore in Next.js App Router (v5-slim)

A minimal Next.js 16 app that renders Firestore data on the server, then hands it to a live listener in the browser, using the v5-slim ReactFire prototype. It runs entirely against the Firebase emulators.

Next 16.3.1 with `cacheComponents: true`, React 19.3.1, firebase 12.19.0. ReactFire is installed from `reactfire-slim-keyed.tgz`, a build of the v5-slim prototype plus the hook state fix described below ([source diff](https://github.com/FirebaseExtended/reactfire/compare/v5-slim-prototype...tyler-reitz:reactfire:spike/v5-slim-stale-frame)).

## Run it

```sh
npm install
npm run emulators            # Auth on 9689, Firestore on 8686; leave running
npm run seed                 # in a second terminal: users A and B, 5 recipes, per-user favorites
npx next build && npm start  # http://localhost:3611
```

The nav bar signs in as the seeded users (`a@example.com` and `b@example.com`, password `password`). To watch a route update live, edit a document in `recipes` or `favorites` from another tab or with the emulator REST API.

## Routes

| Route | Pattern | Files |
| --- | --- | --- |
| `/live` | Server Component reads at request time (`getDocs`), passes `snapshot.toJSON()` to a client component, which resumes a listener with `useFirestoreSerializedQuery` | `app/live/page.tsx`, `app/live-list.tsx` |
| `/live-cached` | Same, but the read is cached with `"use cache"` for an hour. The page can be stale; the listener corrects it after hydration | `app/live-cached/page.tsx` |
| `/favorites` | Per-user data read on the server as the signed-in user (`initializeServerApp` plus a `__session` cookie), then resumed in the browser | `app/favorites/`, `app/server-firebase.ts` |
| `/favorites-client` | Same data, client only: `useUser`, then `useFirestoreCollection`. The baseline | `app/favorites-client/` |

The listener always lives in a client component. App Router has no client loader, and a Server Component can't hold a listener, so there is no handoff to design.

## What was measured

Production build, headless Chromium, emulators, on a test build of these same routes (identical reads and hooks, plus test-only switches). Each result was checked against a control that could fail.

- **First paint:** `/live` shows data at a median of 35 ms (16 to 73 ms on 9 of 10 loads, one at 442 ms). The same list read client-side in a plain Vite app took about 400 ms.
- **Live updates:** another client's write appears in 17 to 83 ms.
- **Stale cache:** a `/live-cached` page 6, 66 or 306 seconds old shows the old list first and is current in 395 to 510 ms, deletes included. One run per age.
- **Client navigation:** a prefetched or router-cached page is a stale snapshot; the listener corrects it in 117 to 380 ms. One run per case.
- **Account switch on `/favorites`:** no error frames in 24 switches, and the previous user's list shows for at most one frame (16 ms, the gap before React re-renders). Without the fixes below, it showed for 30 to 190 ms with an error. The cost is about 45 to 145 ms of loading.

## Next.js gotchas

1. **An uncached `getDocs` fails `next build` with "Next.js encountered the unstable value `new Date()` while prerendering".** The error names `Date`, not Firestore. The SDK appears to be the source: it was the only remaining caller after every `Date` was removed from the page, though the stack trace doesn't show it. Fix: put the read in a `"use cache"` function, or call `await connection()` before it.
2. **Request-time data outside `<Suspense>` fails the build** once `cacheComponents` is on, and so do `export const dynamic` and `export const revalidate`.
3. **Under `<Suspense>`, a signed-in reload shows a fallback frame before the data**, which undoes most of the reason to read on the server. `/favorites` uses `export const instant = false` instead, which blocks on the server and keeps data in the first frame. `"use cache: private"` did not help the first request.
4. **Switching accounts on a server-seeded page shows an error frame** (11 or 12 of 12 switches without a fix). The resumed listener still belongs to the old user, and Firestore rejects it as soon as the SDK switches users, before `router.refresh()` returns. Fix: the component compares the client user with the user the server rendered for, and shows loading until they match (`app/favorites/favorites.tsx`).
5. **Every hook briefly showed the previous query's data when its input changed** (9 to 14 of every 12 to 15 switches, in every framework tested). This is fixed in the ReactFire build used here: the hook resets its state during render when its input changes. One behavior change: changing `forceRefresh` or `includeMetadataChanges` keeps the current data instead of going back to loading.
6. **`initializeServerApp` throws on a malformed token.** Under Cache Components the page returned 200 with the error streamed in, rather than a 500. `app/server-firebase.ts` catches it and renders signed out.
7. **Resuming a subcollection query listens to the wrong collection** (Firebase JS SDK bug, reproduced on 11.10, 12.17 and 13.1). This app uses a top-level `favorites` collection with an `owner` field to avoid it.

## Not covered

Production Auth (the emulators accept unsigned tokens), real token expiry and the hourly cookie refresh, a real CDN, and the Admin SDK as the server reader.
