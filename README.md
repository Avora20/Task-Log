# Task Log

Task Log is a responsive personal task-management web application built with HTML, CSS and vanilla JavaScript. Supabase Auth handles registration, login, logout and persistent sessions. Supabase PostgreSQL stores task lists and tasks with Row Level Security. Task Log is also installable as a Progressive Web App (PWA).

## Run locally

Do not open `index.html` directly with `file://`. Run the folder through a local web server so Supabase authentication redirects work correctly.

### Option 1: Python

1. Open a terminal in the `task-log` folder.
2. Run `python -m http.server 8000`.
3. Visit `http://localhost:8000`.

### Option 2: VS Code Live Server

1. Open the `task-log` folder in VS Code.
2. Start Live Server from `index.html`.
3. Use the local URL it provides and add that exact URL to Supabase's allowed redirect URLs.

## Supabase setup

The browser client is configured in `js/config.js` with the project URL and publishable key supplied for this project. The publishable key is intended for client-side use. **Never add a `service_role` key or secret key to frontend code or commit one to GitHub.**

In the Supabase dashboard:

1. Open **Authentication → URL Configuration**.
2. Set the local development Site URL to `http://localhost:8000` while testing with Python's server.
3. Add `http://localhost:8000/**` to the allowed Redirect URLs. If using Live Server, add its exact local origin/path pattern too.
4. Under **Authentication → Providers**, ensure Email sign-in is enabled.
5. If email confirmation is enabled, confirm the link sent to the registration email before logging in. Check the Supabase email/SMTP settings if confirmation messages do not arrive.

When deploying, replace the local Site URL with the production HTTPS domain and add that domain to the allowed Redirect URLs.

## Features

- Email and password registration, including full name and password confirmation.
- Email and password login.
- Logout.
- Persistent sessions across refreshes.
- Dashboard hidden from signed-out visitors.
- Account name and password updates in Settings; email remains fixed.
- Lists and tasks are loaded from and saved to Supabase PostgreSQL; Row Level Security restricts each account to its own records.
- Installable PWA with app icons, standalone display, static asset caching and an offline fallback. Task creation and synchronisation require an internet connection.

## PWA and offline behaviour

Serve Task Log over HTTPS (Netlify does this automatically) or localhost. On supported browsers, use the browser menu or the **Install app** prompt to add it to the home screen. The service worker caches the application shell and static assets and provides an offline page when navigation cannot reach the network. Supabase authentication and database operations still need an internet connection. The service worker does not cache Supabase API responses or private task data.

## Project structure

- `index.html` — application shell and script loading.
- `css/` — variables, global, dashboard, component and responsive styles.
- `js/config.js` — Supabase project URL and publishable key.
- `js/auth.js` — registration, login, logout, session handling and account updates.
- `js/data.js` — Supabase database access and mapping between database columns and UI fields.
- `js/pwa.js` and `sw.js` — install prompt and service worker caching.
- `assets/` — logo, icons and images.
