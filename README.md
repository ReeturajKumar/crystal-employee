# Employee Performance Check-ins

A lightweight internal tool for monthly performance reviews across a team of 20 employees.

[Live application](https://crystal-employee.vercel.app/login) · [Source code](https://github.com/ReeturajKumar/crystal-employee)

## Features

- **Manager:** review progress, team performance trends, employee search and filters, monthly ratings from 1–5 for Output Quality, Attendance and Teamwork, and written feedback.
- **Employee:** personal score trends and monthly feedback history.
- **Review Intelligence:** checks for score/comment inconsistencies, asks targeted follow-up questions and identifies earlier commitments using up to six previous reviews.
- **Voice drafting:** converts spoken feedback into a review draft for the manager to verify before saving.

Select a demo account on the sign-in page to explore either role. The seed data covers September–November 2026, with December initially left open for new reviews.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Supabase (PostgreSQL), Google Gemini API and Vercel.

## Run locally

1. Install Node.js and create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor to create the tables, constraints and fictional demo data.
3. Copy `.env.example` to `.env.local` and configure the following server-side variables:

   | Variable | Purpose |
   |---|---|
   | `SESSION_SECRET` | Secret used to sign demo sessions |
   | `SUPABASE_URL` | Supabase project URL |
   | `SUPABASE_SECRET_KEY` | Privileged server-only database key |
   | `GEMINI_API_KEY` | Gemini API key |
   | `GEMINI_MODELS` | Optional comma-separated model configuration |

4. Install dependencies and start the development server:

   ```bash
   npm install
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Architecture

The browser uses Next.js pages and Server Actions. Server-side role checks control access to Supabase and Gemini; API keys never need to reach the browser. The database enforces one review per employee per month, valid scores and a required comment. The AI returns structured responses, and a failed AI request does not block manual review submission.

## Prototype limitations

Login uses hardcoded demo accounts rather than production authentication. AI findings are advisory, and the manager makes all final review decisions. Names and email fields are excluded from the AI review check, but free-text comments and recordings may still contain personal information. Production improvements would include proper authentication, rate limits, automated tests, persistent commitment tracking and improved voice privacy.

## Quality checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

For deployment, configure the same server-side environment variables in Vercel. Never commit `.env.local` or real API keys.
