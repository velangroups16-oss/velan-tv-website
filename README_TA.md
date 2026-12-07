# VELAN TV — VELAN FAMILY

Premium Tamil + English responsive website starter.

## 1. Supabase
1. Supabase → SQL Editor → New query.
2. Copy and run `supabase/schema.sql`.
3. Copy Project URL from Settings → General.
4. Copy the **Publishable key** from Settings → API Keys.

## 2. Environment variables
Create `.env` in the project root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Never put a Secret key, service_role key, or database password in frontend code.

## 3. GitHub and Netlify
Upload all project files to the root of your `velan-tv-website` repository. Do not upload `.env` or `node_modules`.
Netlify → Add new project → Import from Git → select repository.
Build command: `npm run build` | Publish directory: `dist`.
Add the two environment variables in Site configuration → Environment variables, then deploy.

## 4. Local preview
Node.js 20+: `npm install`, then `npm run dev`.

## Important production limitations
This is the designed frontend foundation and Supabase database starter, not a fully production-secured portal yet. File inputs currently select files in the browser but do not upload them. Google Drive OAuth/private upload, admin login/dashboard, admin-only status management, server-side validation, rate limiting/CAPTCHA, and private file storage still need implementation before accepting real applicants. Acting demo projects must be confirmed by VELAN TV before they are represented as live casting. Tracking fields are not strong authentication; add rate limiting/CAPTCHA.

Brand: www.velantv.online | Call: +91 93457 46068 | WhatsApp: +91 88074 00167
