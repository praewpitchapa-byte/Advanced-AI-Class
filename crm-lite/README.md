# CRM Lite — Mobile-First CRM MVP

> A simple, teachable CRM built with Next.js 14, Tailwind CSS, and Supabase.
> Built for in-class demos and small teams. Works great on phones first.

---

## What's Inside

| Feature | Details |
|---|---|
| **Login** | Classroom shared password gate (`demo1234`) |
| **Contacts** | Create / edit / delete with search |
| **Leads Pipeline** | 6 stages, one-tap stage change |
| **Tasks** | Grouped by overdue / today / upcoming / done |
| **Notes** | Quick timeline notes per contact |
| **Dashboard** | 4 KPI cards + quick actions |
| **Mobile UX** | Bottom nav, FAB button, large tap targets |

---

## Phase 1 — Architecture

### Folder Tree

```
crm-lite/
├── app/
│   ├── (app)/                    # Authenticated app pages
│   │   ├── layout.tsx            # App shell with BottomNav + auth check
│   │   ├── dashboard/page.tsx    # KPI dashboard
│   │   ├── contacts/
│   │   │   ├── page.tsx          # Contact list + search
│   │   │   └── [id]/page.tsx     # Contact detail + notes
│   │   ├── leads/page.tsx        # Leads pipeline
│   │   └── tasks/page.tsx        # Task list (overdue/today/upcoming)
│   ├── api/
│   │   ├── contacts/route.ts     # GET POST PATCH DELETE
│   │   ├── leads/route.ts        # GET POST PATCH DELETE
│   │   ├── tasks/route.ts        # GET POST PATCH DELETE
│   │   ├── notes/route.ts        # GET POST DELETE
│   │   └── dashboard/route.ts    # GET (summary metrics)
│   ├── login/page.tsx            # Password gate
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Redirects → /login
├── components/
│   ├── layout/
│   │   ├── BottomNav.tsx         # 4-tab mobile nav
│   │   └── TopBar.tsx            # Desktop header
│   ├── contacts/ContactForm.tsx
│   ├── leads/LeadForm.tsx
│   ├── tasks/TaskForm.tsx
│   └── ui/
│       ├── AddButton.tsx         # Floating "+ Add" FAB
│       ├── Badge.tsx             # Stage / tag / status badges
│       ├── EmptyState.tsx
│       ├── Modal.tsx             # Bottom sheet on mobile
│       ├── PageHeader.tsx
│       └── Spinner.tsx
├── hooks/
│   ├── useContacts.ts
│   ├── useLeads.ts
│   ├── useTasks.ts
│   └── useNotes.ts
├── lib/supabase/
│   ├── client.ts                 # Browser client
│   └── server.ts                 # Server client (API routes)
├── types/index.ts                # All TypeScript types
├── supabase/schema.sql           # Run this in Supabase SQL Editor
└── .env.example
```

---

## Phase 2 — Setup

### Step 1 — Create a Supabase project

1. Go to [app.supabase.com](https://app.supabase.com) → **New project**
2. Name it `crm-lite`, pick a region, set a database password
3. Wait ~2 minutes for it to spin up

### Step 2 — Run the SQL schema

1. In your Supabase project, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Copy the entire contents of `supabase/schema.sql`
4. Paste it in and click **Run**
5. You should see: "Success. No rows returned" — tables + seed data are created!

### Step 3 — Get your API keys

1. Go to **Settings → API** in your Supabase project
2. Copy:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **Anon public key** (starts with `eyJ...`)

### Step 4 — Local development

```bash
# Clone / enter the project
cd crm-lite

# Install dependencies
npm install

# Create your .env.local
cp .env.example .env.local
# Edit .env.local and fill in your Supabase keys
```

Your `.env.local` should look like:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx...
NEXT_PUBLIC_CLASSROOM_PASSWORD=demo1234
```

```bash
# Run locally
npm run dev
# Open http://localhost:3000
# Password: demo1234
```

---

## Phase 3 — Mobile UX Features

| Pattern | Implementation |
|---|---|
| **Bottom nav** | 4 tabs: Dashboard / Leads / Contacts / Tasks |
| **FAB button** | Sticky "+ Add" in bottom-right on all list pages |
| **Bottom sheet modal** | Forms slide up from bottom on mobile |
| **Large tap targets** | All buttons >= 44px (min-h-[56px] on nav) |
| **Collapsible optional fields** | Contact form hides source/tags by default |
| **One-tap stage change** | Tap stage badge → inline stage picker appears |
| **Horizontal scroll tabs** | Stage filters scroll without overflow |
| **Grouped task list** | Overdue → Today → Upcoming → Done |
| **Relative timestamps** | Notes show "2h ago", "3d ago" |

---

## Phase 4 — Deploy to Vercel

### Option A — Vercel CLI (fastest)

```bash
# Install Vercel CLI if you haven't
npm i -g vercel

# From the crm-lite directory
vercel

# Follow prompts — it detects Next.js automatically
# When done, add environment variables:
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add NEXT_PUBLIC_CLASSROOM_PASSWORD

# Redeploy with env vars
vercel --prod
```

### Option B — Vercel Dashboard (easiest for class)

1. Push to GitHub:

```bash
git init
git add .
git commit -m "Initial CRM Lite"
git remote add origin https://github.com/YOUR_USERNAME/crm-lite.git
git push -u origin main
```

2. Go to [vercel.com](https://vercel.com) → **New Project** → Import from GitHub

3. **Framework Preset**: Next.js (auto-detected)

4. Add **Environment Variables**:

| Key | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |
| `NEXT_PUBLIC_CLASSROOM_PASSWORD` | `demo1234` (or your chosen password) |

5. Click **Deploy** — done! (~90 seconds)

### Supabase Auth (Optional Upgrade)

To upgrade from the classroom password to real email/password login:

1. Enable **Email Auth** in Supabase → **Authentication → Providers**
2. Replace `app/login/page.tsx` with Supabase Auth sign-in form
3. Uncomment the RLS policies in `supabase/schema.sql`
4. Update `app/(app)/layout.tsx` to check `supabase.auth.getSession()`

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous/public key |
| `NEXT_PUBLIC_CLASSROOM_PASSWORD` | No | Login password (default: `demo1234`) |
| `SUPABASE_SERVICE_ROLE_KEY` | No | For server-side admin operations |

---

## API Reference

All endpoints return `{ data: T | null, error: string | null }`.

### Contacts

| Method | URL | Body / Params |
|---|---|---|
| GET | `/api/contacts` | `?q=searchTerm` |
| POST | `/api/contacts` | `{ name, phone, email, company, source, tags }` |
| PATCH | `/api/contacts?id=UUID` | Any contact fields |
| DELETE | `/api/contacts?id=UUID` | — |

### Leads

| Method | URL | Body / Params |
|---|---|---|
| GET | `/api/leads` | `?stage=qualified&contact_id=UUID` |
| POST | `/api/leads` | `{ title, stage, contact_id, value, notes }` |
| PATCH | `/api/leads?id=UUID` | Any lead fields (incl. `{ stage: "won" }`) |
| DELETE | `/api/leads?id=UUID` | — |

### Tasks

| Method | URL | Body / Params |
|---|---|---|
| GET | `/api/tasks` | `?status=todo&contact_id=UUID` |
| POST | `/api/tasks` | `{ title, due_date, contact_id, lead_id }` |
| PATCH | `/api/tasks?id=UUID` | Any task fields (incl. `{ status: "done" }`) |
| DELETE | `/api/tasks?id=UUID` | — |

### Notes

| Method | URL | Body / Params |
|---|---|---|
| GET | `/api/notes` | `?contact_id=UUID` (required) |
| POST | `/api/notes` | `{ contact_id, body }` |
| DELETE | `/api/notes?id=UUID` | — |

### Dashboard

| Method | URL | Returns |
|---|---|---|
| GET | `/api/dashboard` | `{ total_leads, qualified_leads, won_this_month, tasks_due_today }` |

---

## Phase 5 — Manual Test Checklist

See `TEST_CHECKLIST.md` for 15 manual test cases.

---

## In-Class Demo Script (10 minutes)

**Setup** (before class, 5 min): Deploy to Vercel OR run `npm run dev`. Open on phone + project on screen.

| Time | Action | Teaching Point |
|---|---|---|
| 0:00 | Open app on phone, enter password | Auth gate pattern |
| 0:30 | Show Dashboard KPI cards | Server-side data aggregation |
| 1:30 | Go to Contacts, search "Sarah" | `ILIKE` search in Postgres |
| 2:00 | Tap Sarah → view notes timeline | One-to-many relationship |
| 2:30 | Add a quick note | POST to `/api/notes` |
| 3:30 | Go to Leads → show pipeline stages | Enum type in Postgres |
| 4:00 | Tap a stage badge → change it | PATCH request |
| 5:00 | Add a new lead | POST + form validation |
| 6:00 | Go to Tasks → show overdue/today grouping | Client-side date logic |
| 7:00 | Tap checkbox to complete a task | Optimistic state update |
| 7:30 | Add a new task with due date | Date input pattern |
| 8:30 | Show on desktop — same app scales up | Responsive breakpoints |
| 9:00 | Open Supabase dashboard, show raw tables | Postgres behind the scenes |
| 9:30 | Q&A | — |

---

## Tech Stack

- **Next.js 14** (App Router) — pages, API routes, server components
- **TypeScript** — end-to-end type safety
- **Tailwind CSS** — utility-first mobile-first styling
- **Supabase** — Postgres database + client SDK
- **Vercel** — zero-config deployment

---

*Built for educational purposes. Keep it simple, ship it fast.*
