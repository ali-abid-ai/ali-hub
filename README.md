# ALI HUB

ALI HUB is a personal learning and productivity workspace built with React, Vite and Supabase. It includes cloud authentication, a local-first IndexedDB record store, optional cloud synchronization, and private file storage.

## Stack

- React 18 + Vite
- Supabase Auth, PostgreSQL and private Storage
- IndexedDB for device-local records and files
- GitHub repository import and Gemini-powered AI Assistant (requires deployed Supabase Edge Functions)

## Local setup

1. Install Node.js LTS and run `npm install`.
2. Create or use the existing Supabase project.
3. Run the complete `supabase/setup.sql` file in the Supabase SQL Editor.
4. Copy `.env.example` to `.env` and set the Project URL and anon/publishable key:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
   ```

5. Run `npm run dev`.

Never put a Supabase service-role key or Gemini secret in a `VITE_*` frontend variable. Do not commit `.env`.

## Deployment

### Vercel

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for the **Production** environment in Vercel, then redeploy. Vite embeds these values into the production build, so changing environment variables does not update an already-built deployment.

### GitHub Pages

The GitHub Actions workflow expects repository Actions secrets named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. It builds with the `/ali-hub/` base path.

## Database and security

- User records are stored in `public.records`; Row Level Security policies restrict each user to their own records.
- Private documents and assignment attachments use the `ali-hub-documents` Storage bucket and per-user folder policies.
- Keep the existing Supabase project and its database when redeploying. A frontend redeploy does not require recreating the database.

## Modules

Dashboard, Books, Knowledge Vault, Quizzes, Assignments, Websites, GitHub Repositories, Documents, Projects, Tasks, Calendar, AI Assistant and Settings.

## Offline and backup behavior

- Records and supported files are stored in IndexedDB on the current browser/device.
- Cloud sync requires a valid signed-in Supabase session.
- Offline mode uses the last known account identity where available. Local records are not interchangeable across different browser profiles or devices.
- Export a backup regularly. Do not clear browser site data or IndexedDB unless a verified backup exists.

## Supabase Edge Functions

The repository includes `ai-assistant` and `github-repositories` functions. Deploy them to the same Supabase project and configure their server-side secrets (including `GEMINI_API_KEY` and `GITHUB_TOKEN`) in Supabase. These secrets must never be exposed in frontend environment variables.

## Build check

Run `npm run build` before deployment. GitHub Actions also runs the production build for GitHub Pages.
