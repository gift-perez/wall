# Wall

A 2008 Facebook-style wall. Anyone can write a message, and it appears for everyone who has the page open.

Built with Next.js, React, Tailwind CSS, shadcn/ui and Supabase.

## Features

- Messages up to 280 characters, limited in both the page and the database
- Newest 50 posts, with new ones arriving live through Supabase Realtime
- Optional name and photo on each post (JPG, PNG, GIF or WebP, up to 5 MB)
- Visitors can read and add posts, but not edit or delete them

## Run it locally

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql). It creates the table, access rules, Realtime and photo storage.
3. Copy `.env.example` to `.env.local` and fill in your project URL and public (anon or publishable) key.
4. Optional: run [`supabase/seed.sql`](supabase/seed.sql) to start with a few sample posts. It deletes every existing post first, so don't run it on a wall you want to keep.
5. Run `npm install`, then `npm run dev`, and open http://localhost:3000.

## Deploy to Vercel

Import the repository, add the same two environment variables, and deploy. They are read at build time, so redeploy if you change them.

## Make it yours

Edit `lib/profile.ts` to change the name, network and city. To change the photo, add one to `public/` and update the path there.

## Moderation

Delete unwanted posts from the Supabase table editor, and their photos from the `wall-photos` storage bucket. Open pages show the change after a refresh.
