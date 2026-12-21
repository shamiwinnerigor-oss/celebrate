# Celebrate

Create personal celebration websites with photos, messages and a shareable link.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase Auth, Postgres and Storage
- Vercel

## Local development
1. Install Node.js 20.9 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add your Supabase project URL and publishable key.
4. In Supabase SQL Editor, run the complete contents of `supabase/schema.sql`.
5. Run `npm run dev` and open http://localhost:3000.

## Supabase setup
Create a Supabase project, then run `supabase/schema.sql`. This creates the celebrations table, row-level security policies and public photo bucket. Use the publishable key in browser code. Never expose a Supabase secret or service-role key in browser code or a `NEXT_PUBLIC_` variable.

## Routes
- `/` public homepage
- `/sign-in` account registration and login
- `/dashboard` user's celebrations
- `/create` celebration editor, photo uploads, PNG export and publishing
- `/c/[slug]` public, scrollable celebration website

## Publishing
A signed-in user uploads photos to the public `celebration-photos` bucket and inserts a published celebration record. The public page reads only published records. Each published celebration gets a unique `/c/<slug>` URL with social sharing metadata.

## Deployment
Import this repository into Vercel, set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL`, deploy, then configure the Supabase Auth Site URL and redirect URLs for your Vercel domain.
