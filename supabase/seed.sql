-- Optional: reset the wall to a few sample posts. Run after schema.sql.
-- WARNING: this deletes EVERY post first, including real ones from visitors.
begin;

delete from public.posts;

insert into public.posts (id, author_name, body, created_at) values
  ('00000000-0000-4000-8000-000000000001', 'Anna Reyes',
   'Hey Gift, did you debug your coffee maker yet? Last cup tasted like JavaScript errors.',
   now() - interval '35 minutes'),
  ('00000000-0000-4000-8000-000000000002', 'Marco Santos',
   'Saw your last coding session. Pretty sure you broke Stack Overflow again! 🚨',
   now() - interval '3 hours'),
  ('00000000-0000-4000-8000-000000000003', 'Gift Moses Perez',
   'Finally got my wall up and running. Write something!',
   now() - interval '1 day 2 hours'),
  ('00000000-0000-4000-8000-000000000004', 'Juho',
   'Are you still coding in pajamas, or have you upgraded to full-time sweatpants mode?',
   now() - interval '1 day 6 hours'),
  ('00000000-0000-4000-8000-000000000005', 'Bea Cruz',
   'Rumor has it your laptop has more stickers than code running on it. Confirm?',
   now() - interval '2 days 4 hours'),
  ('00000000-0000-4000-8000-000000000006', 'Paolo Garcia',
   'Coffee in Los Baños this weekend? Bring the laptop, I have a bug for you.',
   now() - interval '4 days 1 hour');

commit;

-- To remove only the samples later:
-- delete from public.posts where id::text like '00000000-0000-4000-8000-%';
