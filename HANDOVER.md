# MAREX website: handover and status

Marine Experts Shipping Company Ltd (MAREX), Km 10 Eleme-Akpajo Expressway, Port Harcourt.
Public website plus a private admin at `/admin`. No public sign-up: only team members added by an owner can sign in.

## Where everything lives

| What | Where |
|---|---|
| Code | GitHub `Thatfideliagirl/marexwebsite`, branch `main` (to be transferred to the client) |
| Domain | **www.marexshipping.com** (bought in Vercel; marexshipping.com redirects to www). marexwebsite.vercel.app still works too. |
| Hosting | Vercel. Every push to `main` deploys automatically |
| Database, logins, files | Supabase project `qcupkvheuowohziolkep` |
| Email | Resend |

## Vercel environment variables (Settings → Environment Variables, Production)

Values are never stored in the repo or pasted in chat.

| Name | What it is |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://qcupkvheuowohziolkep.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → publishable key |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → secret key |
| `RESEND_API_KEY` | Resend → API Keys |
| `NEXT_PUBLIC_SITE_URL` | `https://www.marexshipping.com` (no trailing slash) |
| `MAIL_FROM` | **Add once the domain is verified in Resend**, e.g. `MAREX <info@marexshipping.com>` |
| `NOTIFY_EMAIL` | Optional. Where new enquiries are emailed. Defaults to the site email (marexpershipping@gmail.com) |

`NEXT_PUBLIC_*` values are built into the site: after changing one, **Redeploy** in Vercel.

**Secret (Sensitive) or Config?** When you add a variable, Vercel asks how to store it.
- **Sensitive / secret**: hidden after you save it; nobody (not even you) can read it again, only replace it.
  Use it for anything that unlocks an account: `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`.
- **Config / plain**: stays visible in Vercel. Use it for things that aren't secret: `NEXT_PUBLIC_SITE_URL`,
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `MAIL_FROM`, `NOTIFY_EMAIL`.
  Anything starting with `NEXT_PUBLIC_` is visible to every website visitor anyway, so hiding it adds nothing.

## Database setup (already done on the live project)

Run in Supabase → SQL Editor, in order: `supabase/schema.sql`, then `supabase/admin.sql`
(the end of `admin.sql` grants the server access; that fixed "permission denied for table admins").
Make a user an owner (after creating them in Authentication → Users):

```sql
insert into public.admins (user_id, role, name, title, email)
  select id, 'owner', 'Full Name', 'Managing Director', email from auth.users where email = 'their@email.com'
on conflict (user_id) do update set role = 'owner';
```

## Status (24 Dec 2026)

Working and checked on laptop and phone, day and night:
- Homepage: video hero with slogan, About, Mission & Vision, "How it works" told on one ship
  (arrive → cleared → crew → container landed → sail), Fleet, FAQ, call to action.
- All public pages load with no errors, broken images or sideways scrolling.
- Forms (quote, contact, crew application with CV and certificates, newsletter) submit and give a reference number.
- Admin: sign-in with 0–100% loader, forgot password, first-time walkthrough, overview with visitor numbers,
  enquiries, crew applications with CV preview, news (with display dates and email to subscribers), FAQs,
  fleet photos, subscribers (CSV download), site settings, team (invite, roles, remove) and activity log.

## What's left

1. **Domain** (bought and added in Vercel, 24 Dec). Finish:
   - Vercel env: `NEXT_PUBLIC_SITE_URL` = `https://www.marexshipping.com` (Config), then Redeploy.
   - Supabase → Authentication → URL Configuration: Site URL = `https://www.marexshipping.com`,
     add redirect `https://www.marexshipping.com/admin/**` (covers /admin/welcome, used by invite and password links).
2. **Email (Resend).** Resend → Domains → add `marexshipping.com`, add its DNS records in Vercel → Domains → marexshipping.com → DNS Records, wait for "Verified",
   then add `MAIL_FROM` in Vercel and Redeploy. Until then Resend only delivers to the Resend account's own address,
   so auto-replies to the public and team invite emails don't arrive (invite links can still be copied from the Team page).
3. **Live test** with real details: one quote, one contact message, one crew application with a CV, a newsletter sign-up,
   one news post, one fleet photo change, add and remove a teammate.
4. ~~Inner pages redesign~~ Done: photo headers with breadcrumbs, service pages with "How it works", new Contact, Careers and Quote layouts.
5. ~~Spam protection~~ Done, with no keys or puzzles (`src/lib/server/shield.ts`):
   - a hidden honeypot field that bots fill in;
   - a speed check (sends made less than 2 seconds after the page opens, or posted straight to the API, are dropped);
   - a junk check (messages stuffed with links are dropped);
   - a rate limit (more than 6 sends in 10 minutes from one connection, or 5 an hour from one email, are refused politely).
   Dropped sends get a normal-looking reply, so bots learn nothing; nothing is saved or emailed.
   If bots ever get through anyway, add Cloudflare Turnstile.
6. Handover: Vercel Pro (Hobby is non-commercial), transfer the GitHub repo to the client, short guide for the team.

## Working on it locally

```bash
npm install
ADMIN_DEMO=1 npm run build && ADMIN_DEMO=1 npx next start -p 3410   # admin with sample data, no keys needed
npx eslint src                                                     # must show 0 errors
```
Next.js 16 (App Router, `cacheComponents`), React 19, Tailwind v4. Middleware is `src/proxy.ts`.
Public content is read through `src/lib/content.ts` (cached, refreshed when the admin saves).

## Keeping the database awake
Supabase's free plan pauses a project after about a week with no database activity. `vercel.json` runs a
Vercel Cron job once a day (06:17 UTC) that calls `/api/keepalive`, which reads one settings row. Check it in
Vercel → project → Settings → Cron Jobs. Optional: add a `CRON_SECRET` environment variable (Secret) and
Vercel sends it automatically; the route then refuses anyone else. Supabase Pro ($25/month) removes pausing
entirely and adds daily backups.
