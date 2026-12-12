# Hostinger Business Web Hosting Deployment Guide (Managed Node.js Web App)

Target domain: **https://albernathchildrensfoundation.org**

## 1. Push Code to GitHub
Commit and push your repository (including `package.json`, `server.ts`, `vite.config.ts`, `index.html`, `src/`, and `public/`) to GitHub. Keep `.env` untracked (never commit live keys).

## 2. Create the Node.js Web App in Hostinger hPanel
1. Open **hPanel -> Websites -> Add Website -> Node.js Web App** (or connect an existing domain to a Node.js Web App).
2. Connect your **GitHub repository** and select your main branch so pushes automatically build and deploy.
3. Configure the application settings:
   - **Node.js version:** `22` (22 LTS recommended; `20 LTS` and `24` are also supported)
   - **Build command:** `npm run build`
   - **Entry file / Start file:** `server.js`
   - **Output directory (if asked):** `dist`

## 3. Set Environment Variables in Hostinger hPanel
Add these variables inside your Hostinger Node.js Web App **Environment Variables** section before triggering the deploy (Vite embeds `VITE_*` variables during `npm run build`):

- `NODE_ENV` = `production`
- `APP_URL` = `https://albernathchildrensfoundation.org`
- `VITE_SITE_URL` = `https://albernathchildrensfoundation.org`
- `VITE_SUPABASE_URL` = `https://your-project-ref.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = `your_supabase_anon_key`

> Do **not** hardcode `PORT` unless Hostinger requests one; Hostinger injects `PORT` automatically and `server.js` binds to `process.env.PORT || 3000`.

## 4. Connect Domain & SSL (`albernathchildrensfoundation.org`)
1. Point your domain DNS `A` records for `@` (`albernathchildrensfoundation.org`) and `www` (`www.albernathchildrensfoundation.org`) to your Hostinger hosting IP address (or use Hostinger Nameservers).
2. Enable **SSL** for both `albernathchildrensfoundation.org` and `www.albernathchildrensfoundation.org` in Hostinger hPanel.
3. Traffic to `http://` or `www.albernathchildrensfoundation.org` will automatically receive a permanent `301` redirect to `https://albernathchildrensfoundation.org`.

## 5. Post-Deploy Verification
After Hostinger completes the build and starts `server.js`, verify:
- `https://albernathchildrensfoundation.org/api/health` returns HTTP `200` JSON with `"status": "ok"` and `"supabaseConfigured": true`.
- `https://www.albernathchildrensfoundation.org/` redirects (`301`) to `https://albernathchildrensfoundation.org/`.
- `https://albernathchildrensfoundation.org/robots.txt` points to `https://albernathchildrensfoundation.org/sitemap.xml`.
- `https://albernathchildrensfoundation.org/sitemap.xml` renders localized routes (`/`, `/fr/`, `/sw/`, `/lg/`, `/ar/`, `/es/`, `/de/`).
- View page source on `/fr/` and confirm `<html lang="fr" dir="ltr">`, `canonical`, and `hreflang` tags point to `https://albernathchildrensfoundation.org`.
