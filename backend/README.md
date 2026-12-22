# UPSHIFT Backend & Database Setup Guide

This backend keeps **all privileged credentials, database operations, rate limiting, audit logs, and AI provider calls strictly server-side**, completely separate from the protected public website in `src/`.

## 1. Create a Free Supabase Project (₹0 Budget)

1. Sign up at [supabase.com](https://supabase.com) and create a new **Free** project.
2. Note the free-tier limits: 500 MB PostgreSQL DB, 1 GB Storage, pauses after 7 days of inactivity.
3. Open **SQL Editor** in your Supabase Dashboard and run these two migrations in order:
   - `backend/supabase/migrations/0001_initial_schema.sql`
   - `backend/supabase/migrations/0002_rls_and_storage.sql`
4. **Do NOT run `seeds/demo_seed.sql` in production.** Only use it if you want clearly-labeled `[DEMO]` rows while testing locally.
5. In **Settings → API**, copy:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
   - `service_role secret` key → `SUPABASE_SERVICE_ROLE_KEY` (**never put this in `admin/` or `src/`!**)

## 2. Configure `backend/.env`

Copy `backend/.env.example` to `backend/.env` and fill in your values.

Generate a strong one-time setup token for creating the first Super Admin:
```bash
node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
```
Set `ADMIN_SETUP_TOKEN=<generated>` in `backend/.env`.

## 3. Run the Backend API

```bash
cd backend
npm install
npm run dev
```
The API listens on `http://localhost:4000` (health check: `GET http://localhost:4000/api/admin/health`).

## 4. Create the First Super Admin Account

1. Open the Admin Dashboard (`http://localhost:3001/admin`).
2. Because no `profiles` exist yet, it automatically shows the **Initial Super Admin Setup** screen.
3. Enter your `ADMIN_SETUP_TOKEN`, full name, email, and strong password.
4. Once created, the setup endpoint permanently locks itself. Remove `ADMIN_SETUP_TOKEN` from `backend/.env`.

## 5. Connect the Existing Public Contact Form (Zero Edits to `src/`)

In the root `.env.local` (for the existing public Next.js website), set:
```env
CONTACT_WEBHOOK_URL=http://localhost:4000/api/webhooks/contact
CONTACT_WEBHOOK_SECRET=<same value as backend/.env>
```
The existing `POST /api/contact` route will automatically forward validated enquiries and consultation cards straight into the CRM `leads` table and trigger admin notifications.

## 6. Optional: Free FFmpeg for Server-Side MP4 Assembly

FFmpeg is not installed on this machine by default. To enable server-side MP4 video export in **AI Video Studio**:
```powershell
winget install Gyan.FFmpeg
```
Restart the backend server afterwards; `/api/admin/video/providers` will automatically detect `ffmpeg`. Until then, the studio uses an interactive scene-sequencer preview and lightweight browser WebM export fallback.
