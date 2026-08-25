# Sunrise Assessment App

Digital version of the "Bewertungsformular Assessment KV/IT/FKD" paper form,
for evaluators to fill out on iPad during Sunrise apprenticeship assessment
days. See `sunrise-assessment-app-brief.md` for the full project brief.

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run [`supabase/schema.sql`](supabase/schema.sql) to
   create the `assessments` table and its row-level-security policies.
3. Go to **Authentication → Users** and create a single user with:
   - Email: `evaluator@sunrise-assessment.local` (matches
     `SHARED_LOGIN_EMAIL` in [`src/lib/constants.js`](src/lib/constants.js) —
     change it there first if you want a different email)
   - Password: whatever the team should share. This is the only password
     evaluators enter on the login screen.
4. From **Project Settings → API**, copy the **Project URL** and **anon
   public** key.

## 2. Local setup

```
cp .env.example .env
```

Fill in `.env`:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxxx
```

Then:

```
npm install
npm run dev
```

## 3. Deploy (Vercel)

```
npm install -g vercel   # if you don't have it
vercel
```

Follow the prompts to link/create a project. Then set the two env vars for
the deployed project (Vercel dashboard → Project → Settings →
Environment Variables, or via CLI: `vercel env add VITE_SUPABASE_URL` /
`vercel env add VITE_SUPABASE_ANON_KEY`), then redeploy:

```
vercel --prod
```

Open the resulting URL on the iPad in Safari. Optionally use Safari's
"Add to Home Screen" for an app-like icon — no App Store involved.

## Notes / known limitations (MVP scope)

- No draft auto-save yet — a closed tab or dropped WiFi mid-assessment loses
  unsaved progress on the current step. Deferred per the brief.
- No review/comparison dashboard — data lands in the `assessments` table in
  Supabase; query it directly for now.
- Supabase is a stopgap. Before real candidate data (family situation,
  often minors) is entered, migrate to self-hosted Coolify infra per the
  brief's notes.
