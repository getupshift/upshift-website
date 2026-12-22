# UPSHIFT Admin Dashboard & AI Video Ad Studio

Isolated, minimalist **light-themed** admin portal (`#F8F9FB` / `#FFFFFF` / `#315FEA`) built with Vite + React 19 + TypeScript. It leaves the existing dark-themed Next.js public website in `src/` **100% untouched**.

## Local Development

1. Start the backend API first (see `backend/README.md` for free-tier Supabase setup):
   ```bash
   cd backend
   npm run dev
   ```
2. Start the Admin UI:
   ```bash
   cd admin
   npm install
   npm run dev
   ```
3. Open `http://localhost:3001/admin`.

## Production Deployment at `/admin`

1. Build the admin bundle:
   ```bash
   cd admin
   npm run build
   ```
2. Deploy `admin/dist/` behind a reverse proxy or host rewrite mapping `/admin/*` → admin static app and `/api/admin/*` + `/api/webhooks/*` → the Node backend server (`backend/dist/backend/src/index.js`).
3. Ensure `COOKIE_SECURE=true` and `ALLOWED_ORIGINS` matches your exact HTTPS domain in production.

## Security Notes
- Never place `SUPABASE_SERVICE_ROLE_KEY` or `ADMIN_SETUP_TOKEN` in `admin/`.
- Authentication uses HttpOnly `SameSite=Lax` cookies proxied through `/backend` with server-side rate limiting and PostgreSQL RLS enforcement.
- `<meta name="robots" content="noindex, nofollow" />` is enabled in `admin/index.html`.
