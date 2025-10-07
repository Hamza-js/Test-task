Go Shop Black — Supabase + Next.js Test

A small, production-safe Next.js (App Router) app using Supabase Auth, Row-Level Security (RLS), and Realtime.

Features

- Email/password + Google sign-in (with email confirmation flow + resend)
- Public marketplace listing (read-only)
- Add / manage own businesses (owner-scoped writes via RLS)
- Realtime inserts: new listings appear live without refresh
- Deployed on Vercel; uses only the anon key in the browser

Tech Stack

- Next.js App Router (React Server Components)
- Supabase (Auth, Postgres, Realtime, RLS)
- shadcn/ui + Tailwind CSS
- TypeScript, zod + react-hook-form
- lucide-react icons, sonner toasts

======================================================

Local Setup

# 1) Install

npm i

# 2) Add env (create .env.local)

NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# 3) Dev

npm run dev

======================================================
Auth Configuration

Supabase Dashboard → Authentication

Email: enabled email and turned Confirm email ON.
Google: Authorized Redirect URLs:
https://test-task-six-rose.vercel.app//auth/callback

URL Configuration: Site URL = https://test-task-six-rose.vercel.app

Email/password & Google via Supabase. First-party cookies (Auth Helpers) keep sessions SSR-friendly. Email confirmation flow directs users to /auth/verify-email and then back via /auth/callback which exchanges the auth code and signs them in.

======================================================
App wiring

Server/client clients via @supabase/auth-helpers-nextjs:

lib/supabase/server.ts: createServerComponentClient({ cookies })

lib/supabase/client.ts: createClientComponentClient()

OAuth & email confirmations complete at /auth/callback (route handler exchanges code → session).

Sign-up sets emailRedirectTo to /auth/callback?next=....

“Verify email” page includes Resend confirmation.

======================================================
Realtime Configuration

Enable Realtime on table public.businesses for INSERT events.

supabase
.channel("businesses-inserts")
.on("postgres*changes", { event: "INSERT", schema: "public", table: "businesses" },
(payload) => { /* prepend new business + toast \_/ }
)
.subscribe();

New listings appear instantly in all open tabs.

Realtime channel listens for INSERT on public.businesses. On new rows, the client list prepends the item and shows a toast. The Server Component list on / also revalidates on navigation.

=====================================================
How RLS Are Used

- SELECT is public for marketplace browsing (using (true)).
- INSERT/UPDATE/DELETE require auth.uid() = owner.
- rigger sets owner to auth.uid() before insert, so the client never needs to send owner.

========================================================
Production Improvements

- Edge Functions or middleware to rate limit inserts and protect from spam/bots.
- Currenlty using Client validation via zod + react-hook-form. For production, will add server-side validation (e.g., Route Handlers / Edge Functions) to enforce consistent schemas.
- Current home page fetches 60 items. For production, will use server pagination + infinite scroll when the dataset grows.
- Updates/Deletes Realtime: Currently only INSERT is wired for real-time. For production, will add UPDATE/DELETE listeners for full live sync in manage views.
- Observability: For production, will add basic logging/monitoring for auth errors and DB errors (e.g., Sentry)
