-- Crystal People (Lite): tables and demo data.
-- Paste into the Supabase SQL Editor and run. Safe to run more than once.

begin;

-- IDs match the hardcoded login users in lib/users.ts.
create table if not exists public.employees (
  id text primary key,
  name text not null,
  email text not null unique
);

-- One row per monthly review.
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  employee_id text not null references public.employees (id),
  reviewer_id text not null,
  review_month date not null check (extract(day from review_month) = 1),
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance smallint not null check (attendance between 1 and 5),
  teamwork smallint not null check (teamwork between 1 and 5),
  comment text not null check (char_length(btrim(comment)) between 1 and 2000),
  created_at timestamptz not null default now(),
  unique (employee_id, review_month)
);

-- The browser roles get no access. Only the Next.js server, using the secret
-- key, can read or write, after it has checked who is signed in.
alter table public.employees enable row level security;
alter table public.reviews enable row level security;
revoke all on public.employees, public.reviews from anon, authenticated;
grant select, insert, update, delete on public.employees, public.reviews to service_role;

insert into public.employees (id, name, email) values
  ('emp-01', 'Aarav Sharma', 'aarav.sharma@crystal.example'),
  ('emp-02', 'Aditi Rao', 'aditi.rao@crystal.example'),
  ('emp-03', 'Arjun Mehta', 'arjun.mehta@crystal.example'),
  ('emp-04', 'Diya Nair', 'diya.nair@crystal.example'),
  ('emp-05', 'Farhan Ali', 'farhan.ali@crystal.example'),
  ('emp-06', 'Ishaan Gupta', 'ishaan.gupta@crystal.example'),
  ('emp-07', 'Kavya Iyer', 'kavya.iyer@crystal.example'),
  ('emp-08', 'Kabir Singh', 'kabir.singh@crystal.example'),
  ('emp-09', 'Meera Joshi', 'meera.joshi@crystal.example'),
  ('emp-10', 'Mohit Verma', 'mohit.verma@crystal.example'),
  ('emp-11', 'Neha Kapoor', 'neha.kapoor@crystal.example'),
  ('emp-12', 'Nikhil Das', 'nikhil.das@crystal.example'),
  ('emp-13', 'Pooja Reddy', 'pooja.reddy@crystal.example'),
  ('emp-14', 'Rahul Bose', 'rahul.bose@crystal.example'),
  ('emp-15', 'Riya Sen', 'riya.sen@crystal.example'),
  ('emp-16', 'Rohan Patel', 'rohan.patel@crystal.example'),
  ('emp-17', 'Sana Khan', 'sana.khan@crystal.example'),
  ('emp-18', 'Tanvi Kulkarni', 'tanvi.kulkarni@crystal.example'),
  ('emp-19', 'Vikram Chauhan', 'vikram.chauhan@crystal.example'),
  ('emp-20', 'Zoya Fernandes', 'zoya.fernandes@crystal.example')
on conflict do nothing;

-- Fictional demo reviews, September to November 2026. December is left open
-- so a review can be submitted in the demo.
insert into public.reviews
  (employee_id, reviewer_id, review_month, output_quality, attendance, teamwork, comment, created_at)
select employee_id, 'mgr-01', month::date, quality, attendance, teamwork, comment,
  month::date + interval '1 month' - interval '3 days' + interval '10 hours'
from (values
  ('emp-01', '2026-09-01', 3, 4, 4, 'Reports were on time, but two had wrong totals. Please check figures against the source sheet before sending.'),
  ('emp-01', '2026-10-01', 4, 4, 4, 'Only one small correction this month. The checklist you made for report totals is clearly helping.'),
  ('emp-01', '2026-11-01', 5, 4, 5, 'No errors in any report, and you taught Riya your checklist. Next step: own the monthly summary yourself.'),
  ('emp-02', '2026-09-01', 5, 5, 4, 'Closed every client request within two days and kept the tracker up to date.'),
  ('emp-02', '2026-10-01', 4, 5, 4, 'Steady month with a heavier workload. One request waited a week, so flag it earlier when you are overloaded.'),
  ('emp-02', '2026-11-01', 5, 5, 5, 'Handled the largest client request of the quarter and shared your notes with the whole team.'),
  ('emp-03', '2026-09-01', 4, 4, 4, 'Good, careful work on the stock audit. Try to share progress midway, not only at the end.'),
  ('emp-03', '2026-10-01', 4, 3, 4, 'Work quality held up, but you joined late on four mornings. Let us agree a start time that works.'),
  ('emp-03', '2026-11-01', 3, 2, 3, 'Late on seven days, and the vendor file slipped by a week. Let us talk about what is getting in the way.'),
  ('emp-04', '2026-09-01', 4, 5, 5, 'Calm and helpful with new joiners. Your onboarding notes saved everyone time.'),
  ('emp-04', '2026-10-01', 4, 5, 5, 'Ran the team stand-up for two weeks and kept it short and useful.'),
  ('emp-04', '2026-11-01', 4, 5, 5, 'Reliable again. I would like you to lead a small project in the new year.'),
  ('emp-05', '2026-09-01', 2, 4, 3, 'Several invoices had to be redone because of missing fields. Use the template for each one.'),
  ('emp-05', '2026-10-01', 3, 4, 3, 'Fewer missing fields since you started using the template. Three invoices still needed rework.'),
  ('emp-05', '2026-11-01', 4, 4, 4, 'One invoice returned out of forty. That is real progress from September.'),
  ('emp-06', '2026-09-01', 4, 4, 2, 'Strong individual work, but two teammates did not know the plan had changed. Post changes in the group chat.'),
  ('emp-06', '2026-10-01', 4, 4, 3, 'You shared updates more often. Please also reply when others ask for input.'),
  ('emp-06', '2026-11-01', 5, 4, 3, 'Excellent dashboard work. Teamwork is improving, and a weekly check-in with Kavya would help.'),
  ('emp-07', '2026-09-01', 5, 4, 4, 'The process guide you wrote is clear enough that new staff use it without help.'),
  ('emp-07', '2026-10-01', 5, 4, 4, 'Found and fixed a recurring error in the order sheet before it reached a client.'),
  ('emp-07', '2026-11-01', 5, 5, 4, 'Consistently high quality. Let us plan how you can review the work of others next quarter.'),
  ('emp-08', '2026-09-01', 3, 3, 3, 'Okay month.'),
  ('emp-08', '2026-10-01', 3, 3, 3, 'Fine overall.'),
  ('emp-08', '2026-11-01', 3, 3, 4, 'Helped cover the support desk for two days. Pick one area to improve, such as response time.'),
  ('emp-09', '2026-09-01', 4, 5, 4, 'Full attendance and tidy records. Ask for harder tasks when you have spare time.'),
  ('emp-09', '2026-10-01', 4, 5, 4, 'Took on the supplier comparison and delivered it two days early.'),
  ('emp-09', '2026-11-01', 5, 5, 4, 'Your supplier comparison was used in the final decision. Great initiative.'),
  ('emp-10', '2026-09-01', 4, 3, 4, 'Good output. Two absences were not logged, so please record leave in advance.'),
  ('emp-10', '2026-10-01', 4, 4, 4, 'All leave was planned and logged this month. Output stayed solid.'),
  ('emp-10', '2026-11-01', 4, 5, 4, 'Full attendance, and the weekly summaries are easier to read now.'),
  ('emp-11', '2026-09-01', 5, 5, 5, 'Led the client workshop and followed up on every open question within a day.'),
  ('emp-11', '2026-10-01', 4, 5, 5, 'Supported two teammates through a busy period while keeping your own work on track.'),
  ('emp-11', '2026-11-01', 4, 4, 5, 'Still strong, though you seem stretched. Let us move one project to someone else.'),
  ('emp-12', '2026-09-01', 2, 3, 3, 'Three tasks missed their deadline. Plan your work in smaller steps and tell me early if one is stuck.'),
  ('emp-12', '2026-10-01', 2, 3, 3, 'Two deadlines missed again. We agreed on a short Monday planning call to fix this.'),
  ('emp-12', '2026-11-01', 3, 4, 3, 'The Monday call is working: one late task, down from three. Keep going.'),
  ('emp-13', '2026-09-01', 4, 4, 5, 'You settled a disagreement between two teams fairly and quickly.'),
  ('emp-13', '2026-10-01', 4, 4, 5, 'Client notes were detailed and shared the same day. Others are copying your format.'),
  ('emp-13', '2026-11-01', 5, 4, 5, 'Delivered the holiday schedule with no gaps in cover. Very well organised.'),
  ('emp-14', '2026-09-01', 4, 4, 3, 'Good analysis on the cost report. Present it to the team next time instead of only emailing it.'),
  ('emp-14', '2026-10-01', 4, 4, 4, 'You presented the cost report clearly and answered questions well.'),
  ('emp-14', '2026-11-01', 4, 3, 4, 'Useful savings found in the travel budget. Watch the late starts, three this month.'),
  ('emp-15', '2026-09-01', 3, 4, 4, 'Learning quickly in your first full month. Ask questions earlier when instructions are unclear.'),
  ('emp-15', '2026-10-01', 3, 5, 4, 'You asked for help at the right time on the payroll file. Accuracy is the next focus.'),
  ('emp-15', '2026-11-01', 4, 5, 4, 'Accuracy improved a lot after using the report checklist. Ready for independent work.'),
  ('emp-16', '2026-09-01', 5, 3, 4, 'Excellent design work. Four late arrivals delayed the morning handover.'),
  ('emp-16', '2026-10-01', 5, 3, 4, 'Quality is still excellent, but handovers were late again on three days.'),
  ('emp-16', '2026-11-01', 5, 4, 4, 'On time for all but one handover, with the same high quality. Thank you for fixing this.'),
  ('emp-17', '2026-09-01', 4, 5, 4, 'Kept the help desk queue under ten open items all month.'),
  ('emp-17', '2026-10-01', 3, 5, 4, 'The queue grew while you covered for a colleague. Understandable, and well communicated.'),
  ('emp-17', '2026-11-01', 4, 5, 5, 'Queue back under ten, and you wrote answers for the five most common questions.'),
  ('emp-18', '2026-09-01', 5, 4, 4, 'The training slides were well structured, and attendees rated them highly.'),
  ('emp-18', '2026-10-01', 4, 4, 4, 'Good follow-up training. Leave more time for questions in the next session.'),
  ('emp-18', '2026-11-01', 3, 4, 3, 'The last session felt rushed, and the materials arrived late. Let us review your workload together.'),
  ('emp-19', '2026-09-01', 3, 5, 3, 'Dependable attendance. Speak up more in planning meetings, because your ideas are useful.'),
  ('emp-19', '2026-10-01', 3, 5, 4, 'You suggested the new filing order, and it cut search time for everyone.'),
  ('emp-19', '2026-11-01', 4, 5, 4, 'More confident in meetings and better written updates. A good month.'),
  ('emp-20', '2026-09-01', 4, 4, 4, 'Managed two events smoothly and stayed within budget.'),
  ('emp-20', '2026-10-01', 5, 4, 4, 'The vendor deal you negotiated reduced event costs by a tenth.'),
  ('emp-20', '2026-11-01', 5, 4, 5, 'Planned the year-end event with three teams and kept everyone informed.')
) as demo (employee_id, month, quality, attendance, teamwork, comment)
on conflict do nothing;

commit;
