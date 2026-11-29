# ASTERIA account and cloud snapshot setup

ASTERIA now includes an optional Supabase account panel in **Settings & Security**. It supports email/password authentication, password-reset email requests, explicit cloud snapshot upload, and explicit restore on another device.

## 1. Create a Supabase project

Create a project at https://supabase.com/dashboard. In Authentication settings, enable Email sign-in and configure email confirmation and your site's redirect URL. The app is static GitHub Pages; add `https://amksoul3429-ui.github.io/ASTERIA/` to the allowed redirect URLs.

## 2. Create the profile table

Open the SQL Editor and run `supabase/asteria_profiles.sql`. The table enables Row Level Security, grants access only to authenticated users, and requires `auth.uid() = user_id` for every read/write. Each account gets one JSON snapshot row.

## 3. Configure ASTERIA

In ASTERIA → Settings & Security → Private cloud account, enter the Supabase project URL and public publishable/anon key. These are browser-side public project values; never use the Supabase service-role key in the app. Save settings, create an account or sign in.

Email confirmation may be required depending on the project's Auth settings. If signup returns no active session, confirm the email and sign in.

## 4. Move data between devices

- **Upload this device** replaces the cloud snapshot with the current browser's full ASTERIA data.
- **Restore from cloud** replaces this browser's local ASTERIA data with the saved cloud snapshot. Export a backup first.

These are deliberately explicit, one-way actions. There is no silent background sync or automatic merge. Sign out when using a shared device.

## Security notes

- Passwords are sent only to Supabase Auth over HTTPS and are not saved by ASTERIA.
- Access/refresh tokens are stored in sessionStorage for the current browser tab/session, not in localStorage.
- The public anon key is designed for browser use; Row Level Security is the actual data access boundary.
- All profile rows are isolated by the authenticated user's UUID.
- Cloud snapshots contain the user's ASTERIA records, including journal content. Review Supabase's region, retention, privacy and account-security settings before enabling.
- Browser-local data remains on the device until explicitly uploaded. Cloud snapshots are not end-to-end encrypted by ASTERIA; Supabase manages server-side storage security.
- A password reset email is requested through Supabase Auth. Configure the project's email provider and redirect allowlist.
