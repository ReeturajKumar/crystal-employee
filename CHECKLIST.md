# Crystal People (Lite): checklist and handoff

Status on 18 December 2026, commit `b8da478`. Source of the requirements: `Developer Assignment.pdf` (kept locally, marked Confidential).

**In short:** the app works for both roles with real Supabase data. The AI feature, hosting, technical document and short note are still missing. The AI feature is the biggest gap, because the assignment grades it directly.

## 1. Assignment checklist

### Features

- [x] **Simple login.** Hardcoded users: 1 manager and 20 employees. One-click demo accounts on the login page.
- [x] **Manager: score an employee 1–5** on Output Quality, Attendance and Teamwork.
- [x] **Manager: written comment** on every review (required, up to 2,000 characters).
- [x] **Manager: submit the review.** Saved to Supabase, one review per employee per month.
- [x] **Employee: score history and feedback in a timeline.** Employees see only their own reviews.
- [x] **Supabase database.** One row per monthly review with scores, comment, employee and timestamp.
- [ ] **AI feature using a free AI API.** Not started. It must add real value, not decoration.

### Tech stack

- [x] React or Next.js (Next.js 16)
- [x] Supabase
- [ ] Any free AI API

### Submission

- [ ] **Hosted tool link.** Not deployed yet.
- [ ] **GitHub link.** Code is pushed to `ReeturajKumar/crystal-employee`, but the repository is private, so reviewers can't open it yet.
- [ ] **One-page technical document.** Not written.
- [ ] **Short note.** Must answer: why did you use AI the way you did, and what would you improve with more time?
- [ ] **Submit the Google Form.** The link is in the PDF.

## 2. What is left, in order

### Step 1: Remove the confidential PDF from GitHub

`Developer Assignment.pdf` was pushed in commit `b8da478`. Do this before making the repository public.

- [ ] Remove the PDF from the Git **history**, not only from the latest commit. This needs a force push, so ask the owner first.
- [ ] Add it to `.gitignore`, and keep the local copy.

### Step 2: Build the AI feature

Suggested idea, **not yet approved by the owner**: check the manager's comment before saving. The AI points out feedback that is vague, harsh or doesn't match the scores, and suggests a clearer version. The manager decides whether to use it.

Why it is useful: employees read these comments, and a manager writes 20 of them each month.

- [ ] Owner confirms the idea
- [ ] Owner creates a free API key (for example Google Gemini, from Google AI Studio) and adds it to `.env.local`
- [ ] Add the variable name, without the value, to `.env.example`
- [ ] Call the AI from the server only, after `requireUser("manager")`
- [ ] Don't send employee names or emails to the AI provider
- [ ] Saving a review must still work if the AI is slow, down or over its free limit
- [ ] The AI never changes scores or saves text without the manager's approval
- [ ] Test with good, vague, harsh and mismatched comments

### Step 3: Deploy

- [ ] Deploy to Vercel or similar, using Node.js 22
- [ ] Set `SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and the AI key in the hosting settings
- [ ] Test both roles on the live link, on a computer and a phone

### Step 4: Write and submit

- [ ] Replace `README.md`, which is still the default Next.js text
- [ ] Write the one-page technical document
- [ ] Write the short note
- [ ] Make the repository public, or give the reviewers access
- [ ] Open both links in a private browser window, then submit the form

## 3. Context for the next agent

### Pages

| Address | What it does |
|---|---|
| `/login` | Login with demo accounts |
| `/manager` | Dashboard: 8 cards and a month picker |
| `/manager/team` | Employee table: filters, sorting, search, 20 per page |
| `/manager/[employeeId]` | Review form, with past reviews in a side drawer |
| `/employee` | The employee's own scores and feedback timeline |

### Where things are

| File | Purpose |
|---|---|
| `lib/users.ts` | Hardcoded users and demo passwords |
| `lib/session.ts`, `lib/session-token.ts` | Signed login cookie (8 hours) and `requireUser(role)` |
| `proxy.ts` | Early redirects by role |
| `lib/supabase.ts`, `lib/reviews.ts`, `lib/team.ts` | Database client, reading and saving reviews, team figures |
| `app/manager/[employeeId]/actions.ts` | Checks and saves a review. The AI check belongs near here |
| `app/manager/[employeeId]/review-form.tsx` | The form the AI result would appear in |
| `supabase/schema.sql` | Tables, rules and demo data. Safe to run again |

### Run it

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the values
3. Run `supabase/schema.sql` in the Supabase SQL Editor (already done for the current project)
4. `npm run dev`, then open `http://localhost:3000`

Before finishing any change, run `npm run lint`, `npm run build` and `npx tsc --noEmit`.

### Rules to follow

- **Tailwind CSS utilities only.** No inline styles, custom CSS or hardcoded values such as `w-[123px]`. This is a strict rule from the owner.
- **Keep the current design:** black, white and grey, compact and full width. Red is only for form errors. The owner chose the single-card review page, so don't redesign it.
- **Read `AGENTS.md` first.** This Next.js version differs from older ones. Its guides are in `node_modules/next/dist/docs/`.
- **Every manager or employee page and action must call `requireUser(role)`.** The Supabase key bypasses database access rules, so this check is what protects the data.
- **Never put secrets in the code, chat or Git.** Never prefix them with `NEXT_PUBLIC_`.
- **Don't save test reviews in the real database.** It holds 60 demo reviews (September to November 2026). December is left empty for the live demo.

### Known limits

These are acceptable for a prototype and useful for the "what would you improve" answer.

- Login uses shared demo passwords, with no sign-up, password reset or limit on attempts.
- A manager can review only the current month (India time) and can't edit or delete a saved review.
- There is one manager, and employees can't be added from the app.
- Testing so far was done by hand and with temporary scripts. The project has no automated tests.
- The dashboard reads at most 1,000 reviews, about four years for 20 people.
