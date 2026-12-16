# Elsewhere

**Live:** https://elsewhere-seven-phi.vercel.app

A field guide to a life with more in it. Elsewhere turns curiosity into small, real-world quests you can save, accept, and actually finish — then share with the people you follow.

This is a complete, mobile-first PWA: React, TypeScript, Vite, Tailwind CSS, Lucide icons, and LocalStorage for private progress. Google sign-in, a following feed, reactions, comments, challenge and duo invites, and messages are powered by Firebase Auth and Firestore when Firebase keys are configured. Without keys, the private journal still works locally; the community circle is simply unavailable.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

For a production build with the service worker enabled:

```bash
npm run build
npm run preview
```

Other scripts: `npm run typecheck`.

## The loop

1. **Discover** — a featured invitation, a swipeable deck (or visible buttons), category filters, and quieter recommendations.
2. **Save or accept** — saving keeps a quest in My Quests; accepting moves it into progress. Accepting never completes anything.
3. **Experience** — read the steps and field notes, then start the quest when you are ready.
4. **Complete** — add an optional mood, reflection, and one photo. XP is awarded once per quest, achievements unlock automatically, and the celebration is the only reward loop.
5. **Share** — signed-in completions appear in your followers' community feed.
6. **Community** — follow people, invite someone to a quest, accept or decline challenges, react or add one short comment to feed posts, and keep a simple message thread. Live updates arrive through Firestore `onSnapshot` while the page is open.

### More in the app

- **Quest of the day** appears at the top of Discover. It is picked from the date, stays the same all day, and skips quests you have finished.
- **Search and saved filters** let you search quest titles and descriptions, combine them with categories, and pin filters for later.
- **Streaks and weekly recap** on Progress count days in a row with a completion, plus quests finished, XP gained, and categories touched this week.
- **Memory resurfacing** brings back a past completion on its anniversary, or an older journal entry with a note, mood, or photo.
- **Passport** collects completed quests as stamps grouped by category.
- **Editable steps** let you check off a quest's steps and add your own while it is in progress.
- **Duo quests** invite a specific person to finish a quest with you. When both people complete it, both get a duo badge on Progress.
- **Share card** draws a downloadable PNG with the quest title, category, mood, and photo when one exists. It uses the Web Share API when the browser supports it.
- **Journal export** in Profile creates a readable copy, Markdown file, or JSON file of completed quests with dates, moods, notes, and photos.
- **Unread badge** on the Community nav item counts new messages and pending invites.
- **Offline queue** keeps completions made without a connection in local storage and shares them when the browser is back online.

Onboarding includes an optional Google sign-in step. Signing in sets your display name from Google (falling back to a tidy version of your email address), and you can always change it in Profile.

## Firebase setup (social features)

The app is designed to run with or without Firebase.

### 1. Create the Firebase project

1. Open the [Firebase console](https://console.firebase.google.com) and create a project.
2. Add a **Web app** and copy the web configuration values.

### 2. Enable Google sign-in

1. Go to **Authentication → Sign-in method** and enable **Google**.
2. Under **Authentication → Settings → Authorized domains**, add:
   - `localhost`
   - your production domain (for example `elsewhere-seven-phi.vercel.app`)

### 3. Create Firestore

1. Go to **Firestore Database** and create a database.
2. Open the **Rules** tab, paste the contents of `firestore.rules`, and publish — or deploy the checked-in rules:
   ```bash
   firebase deploy --only firestore:rules --project your-project-id
   ```
3. The rules keep profiles readable to signed-in people, let each person write only their own data, let invite recipients respond, and keep message threads limited to their participants. The same rules cover the newer collections: `reactions`, `comments`, and `duoProgress`. Publish the latest `firestore.rules` before using reactions, comments, or duo badges. The existing community still loads if those rules are not published yet, but the new collections stay empty until they are.

### 4. Add environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Restart the dev server after changing env values.

For Vercel, add the same variables under **Project → Settings → Environment Variables** and redeploy. They are build-time values, so a redeploy is required after changing them.

### Starting from zero

Every new journal starts completely empty: no demo profile, no pre-completed quests, no XP, and no badges. The curated quest catalogue in Discover is shared content, not saved progress, so it is always available to browse. Progress is scoped to whichever account is signed in on this device:

- A guest journal is stored under `elsewhere.state.v2.guest`.
- A Google account's journal is stored under `elsewhere.state.v2.account.<uid>`.

Signing in with a new Google account starts at zero. Signing out and back in with the same account restores that account's own saved quests, completions, and XP. A different Google account on the same device gets a separate journal.

### Without Firebase

If the variables are missing, the app shows a clear note instead of failing. The private journal, quest catalogue, and completions all work locally. Google sign-in, the following feed, challenge invites, and messages need Firebase.

### Implementation notes

- The Firebase SDK is loaded from the official `gstatic.com` ES module CDN at runtime, so the static Vite build has no extra bundle dependency. Google sign-in and social features need a network connection; the rest of the quest loop works offline.
- Private progress is stored per account on the device. Only the social parts of the app (profile, level, interests, shared completions, invites, and messages) are written to Firestore.
- Social code lives in `src/lib/social.ts` and `src/store/SocialContext.tsx`. `subscribeToSocialSnapshot` watches profiles, following, completions, invites, threads, reactions, comments, and duo progress with `onSnapshot`; if the SDK cannot subscribe, it falls back to one read. Message threads also subscribe live. With Firebase not configured, the app keeps working as a private local journal.
- Offline completions wait in `elsewhere.offline.v1.<uid>` and are posted with an idempotent document id when the account is online again. Completion notes travel with that queued update.
- Share cards are drawn on a local canvas. Journal exports and photos are built on the device; nothing extra is uploaded.

## Deploy to Vercel

The project is configured for Vercel with `vercel.json` (Vite build, `dist` output, SPA fallback, caching/security headers) and `.vercelignore`.

**From the terminal (fastest):**

```bash
npm run deploy       # production deploy
```

This project is already linked to Vercel, so `npm run deploy` publishes straight to production at https://elsewhere-seven-phi.vercel.app. Run `npx vercel` instead for a preview URL. If you move the project to a different machine, run `npx vercel login` and `npx vercel link` once first.

**From the dashboard:**

1. Push this folder to a GitHub/GitLab/Bitbucket repo.
2. In Vercel, choose **Add New → Project** and import the repo.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Add the Firebase environment variables if you want social features.
5. Deploy. Every push to `main` will publish automatically.

The production service worker is enabled automatically in Vercel builds, so the deployed app is installable and works offline after the first visit.

## Project shape

- `src/screens` — onboarding, discover, community, my quests, create, progress, profile
- `src/components` — shell, navigation, quest artwork, modals, sign-in card, invite and message modals
- `src/store` — LocalStorage app state, social context, toasts, and global UI state
- `src/data` — curated quest catalogue, interests, and achievements
- `src/lib` — XP/level math, formatting, image compression, install prompt, Firebase/social client
- `public` — PWA manifest, icons, and service worker
- `firestore.rules` — recommended Firestore security rules, deployable with `firebase.json`

## Notes

- Guest data key: `elsewhere.state.v2.guest`. Account data key: `elsewhere.state.v2.account.<uid>`. The Profile screen can reset the current account's progress.
- The old demo keys (`elsewhere.state.v1` and `elsewhere.social.v1`) are cleared on first load so seeded journals cannot leak into a real account.
- The service worker is registered only in production builds and caches the app shell for offline use.
- Routing uses `HashRouter` so the build can be hosted as static files or wrapped with Capacitor later without server rewrites.
- Photos are compressed to a small JPEG on the device before being stored. They are never uploaded — only the quest title, category, XP, and optional reflection text are shared.
- Quests are high-school-safe prompts: free or low cost, no precise location sharing, no transport required. They are invitations, not instructions.
