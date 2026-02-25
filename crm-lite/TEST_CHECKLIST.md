# CRM Lite — Manual Test Checklist (Phase 5)

> 15 test cases covering all MVP features. Run these after setup to verify everything works.
> Each test should take under 60 seconds on a phone.

---

## How to Use This Checklist

- Check each item as you test it: `[ ]` → `[x]`
- Test on **mobile (phone)** first, then verify on desktop
- Start fresh: open the app in an incognito/private browser window

---

## Test Cases

### Auth (Login)

| # | Test | Steps | Expected Result |
|---|---|---|---|
| 1 | **Correct password login** | Open `/login`, type `demo1234`, tap Sign In | Redirected to `/dashboard` |
| 2 | **Wrong password rejected** | Open `/login`, type `wrongpassword`, tap Sign In | Red error message shown, stays on login |
| 3 | **Auth guard redirect** | Open `/dashboard` directly (no login) | Redirected to `/login` |

---

### Dashboard

| # | Test | Steps | Expected Result |
|---|---|---|---|
| 4 | **KPI cards load** | Log in, view dashboard | 4 cards show with non-zero numbers (from seed data) |
| 5 | **KPI cards are tappable** | Tap "Total Leads" card | Navigates to `/leads` |

---

### Contacts

| # | Test | Steps | Expected Result |
|---|---|---|---|
| 6 | **Create a contact** | Go to Contacts → tap "+ Add Contact" → fill name + email → tap "Add Contact" | New contact appears in list immediately |
| 7 | **Search contacts** | Type "Sarah" in search bar | Only contacts matching "Sarah" appear |
| 8 | **Edit a contact** | Hover/press a contact → tap edit (pencil icon) → change company → tap "Update" | Company name updated in list |
| 9 | **Delete a contact** | Hover/press a contact → tap delete (trash icon) → confirm | Contact removed from list |
| 10 | **View contact detail + notes** | Tap a contact name → view detail page | Shows name, email, phone, tags, and notes timeline |

---

### Notes

| # | Test | Steps | Expected Result |
|---|---|---|---|
| 11 | **Add a note** | Open a contact detail page → type in the note box → tap "Add" | Note appears in timeline with "just now" timestamp |

---

### Leads Pipeline

| # | Test | Steps | Expected Result |
|---|---|---|---|
| 12 | **Add a lead** | Go to Leads → tap "+ Add Lead" → fill title + select stage → tap "Add Lead" | New lead appears in list |
| 13 | **One-tap stage change** | Tap the stage badge on any lead → select a different stage from the inline picker | Stage badge updates instantly |

---

### Tasks

| # | Test | Steps | Expected Result |
|---|---|---|---|
| 14 | **Add a task with due date** | Go to Tasks → tap "+ Add Task" → fill title → pick today's date → tap "Add Task" | Task appears in "Due Today" section |
| 15 | **Complete a task** | Tap the circle checkbox on any "todo" task | Checkbox fills green, task moves to "Done" section |

---

## Bonus Checks (not required but good to verify)

- [ ] App looks correct on small screen (iPhone SE / 375px wide)
- [ ] App looks correct on desktop (1280px wide)
- [ ] Bottom navigation highlights the active tab
- [ ] "+ Add" floating button is visible on Leads, Contacts, Tasks pages
- [ ] Modal closes when tapping outside it (on desktop) or pressing Escape
- [ ] Overdue tasks appear in red "Overdue" section
- [ ] Empty state messages show when no data exists
- [ ] Dashboard "Due Today" count matches actual tasks due today

---

## Common Issues & Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| "Invalid API key" error | Supabase keys not set | Check `.env.local` has correct keys |
| Empty dashboard (all zeros) | SQL schema not run | Run `supabase/schema.sql` in Supabase SQL Editor |
| "relation does not exist" error | Tables not created | Re-run the full SQL schema |
| Can't log in | Wrong password env var | Check `NEXT_PUBLIC_CLASSROOM_PASSWORD` in `.env.local` |
| White screen after login | Auth check failing | Clear sessionStorage in browser DevTools |

---

*All 15 tests passing = MVP is ready to ship!*
