# Crystal People (Lite): Technical Report

A simple tool for monthly performance check-ins for a team of 20.

**Live app:** https://crystal-employee.vercel.app/login 
**Code:** https://github.com/ReeturajKumar/crystal-employee

**Try it:** open the app and click a demo account on the sign-in page.

- Manager: `priya.menon@crystal.example` / `manager123`
- Employee: `aarav.sharma@crystal.example` / `employee123`

December 2026 is left open, so you can write and save a review right away.

## What it does

- **Manager:** scores each person from 1 to 5 on Output Quality, Attendance and Teamwork, writes a comment and saves it. The manager also gets a team dashboard and an employee list with filters.
- **Employee:** sees their own scores and the manager's feedback as a timeline.
- **AI (Google Gemini, free tier):** checks the manager's review before it is saved, and can turn a spoken review into a draft.

## Requirements

| Requirement | Status |
|---|---|
| Simple login with hardcoded users | Done |
| Manager scores 1–5 in 3 areas, adds a comment and submits | Done |
| Employee sees score history and feedback as a timeline | Done |
| Supabase: one row per monthly review | Done |
| Free AI API used in a useful way | Done |

## How it is built

- **Next.js 16 with React and TypeScript.** Pages are built on the server, and forms save through Server Actions, so there is no separate API layer.
- **Supabase** stores the data. Only the server talks to it.
- **Google Gemini** is the AI. Only the server calls it.
- **Tailwind CSS** handles styling, in black and white.
- **Vercel** hosts the app.

The browser never holds a secret key and never calls Supabase or Gemini directly.

## Database

**`reviews` table: one row per person per month.**

| Column | Rule |
|---|---|
| `employee_id` | Must be a real employee |
| `review_month` | Only one review per person per month |
| `output_quality`, `attendance`, `teamwork` | Between 1 and 5 |
| `comment` | Required, up to 2,000 characters |
| `created_at` | Set automatically when the review is saved |

An `employees` table holds the 20 names. The database blocks all public access, so only the server can read or write. The setup and demo data are in `supabase/schema.sql`.

## Security

- **Signed login cookie:** it lasts 8 hours and can't be faked.
- **Checked on every page and action:** each one checks who is signed in and their role, so an employee can't use manager features.
- **Own data only:** employees see only their own reviews. Their ID comes from the login cookie, not the web address.
- **Checked twice:** input is checked by the form and again on the server, and the database rules are the final check.
- **Keys stay on the server:** they never reach the browser.

## The AI feature

The AI helps with the one part numbers can't cover: the written feedback. It only gives suggestions. It never sets a score or saves anything.

**Check with AI.** Before saving, the manager can ask the AI to check the draft. It flags:

- **Scores that don't match the comment.** Example: Teamwork 2/5, but the comment praises teamwork.
- **Vague feedback.** Example: "Improve what, exactly? What is the goal for next month?"
- **Unfinished goals from earlier months.** Example: "Write handover notes (from November): still open."

**Speak the review.** The manager records up to 90 seconds. The AI fills in the scores and a clean comment, and the manager checks them before saving.

**Built to be safe:**

- **No names or emails sent:** the check sends only scores, comments and months.
- **Answers in a fixed format:** the app can always display them.
- **Saving never depends on the AI:** if it is slow or down, the manager can still save.

## Run it locally

1. Run `supabase/schema.sql` in the Supabase SQL Editor.
2. Copy `.env.example` to `.env.local` and fill in `SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `GEMINI_API_KEY`. The Gemini key is free from Google AI Studio.
3. Run `npm install`, then `npm run dev`, and open `http://localhost:3000`.

## Short note

**Why I used AI this way**

The weakest part of a monthly review is the comment, not the scores. Comments are often vague, don't match the scores, or forget last month's goals. Fixing that needs reading and judgement, which is what AI is good at. So the AI checks the manager's review instead of writing it, and the manager stays in charge.

**What I would improve with more time**

- **Real login:** proper accounts instead of shared demo passwords.
- **Automated tests:** for saving reviews and for the AI's answers.
- **Saved goals:** keep the goals from each review so employees can see them.
- **Voice privacy:** remove spoken names before sending a recording.
