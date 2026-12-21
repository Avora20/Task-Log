# Task Log

Task Log is a responsive personal task-management application built with HTML, CSS and vanilla JavaScript. It uses Supabase Authentication for user accounts and PostgreSQL with Row Level Security (RLS) to store each user's task lists and tasks. Task Log is also installable as a Progressive Web App (PWA).

- **Live application:** https://task-log-atf.netlify.app/
- **Source repository:** https://github.com/Avora20/Task-Log

## Features

- Register and sign in with an email address and password.
- Persistent authentication sessions, logout and protected app access.
- Update account name and password; the registered email address remains fixed.
- Create, rename and delete task lists.
- Create, edit, complete, reopen and delete tasks.
- Set task priorities and due dates.
- View dashboard task statistics and filter/sort tasks.
- Store lists and tasks in Supabase so they are available when signing in on another device.
- Use database Row Level Security so accounts can access only their own records.
- Install the app on supported mobile and desktop browsers.
- Load the cached application shell and offline fallback when the network is unavailable.

Task creation, authentication and synchronisation require an internet connection. The PWA does not currently provide offline task editing or background synchronisation.

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- Supabase Auth
- Supabase PostgreSQL and Row Level Security
- Progressive Web App manifest and service worker
- Netlify hosting

## Run locally

Do not open `index.html` directly using a `file://` URL. Run the project through a local web server.

### Python

1. Download or clone this repository.
2. Open a terminal in the project folder.
3. Run:

   ```bash
   python -m http.server 8000
   ```

4. Visit `http://localhost:8000`.

### VS Code Live Server

1. Open the project folder in Visual Studio Code.
2. Start the Live Server extension from `index.html`.
3. Use the local URL shown by Live Server.

## Supabase configuration

The browser client configuration is in `js/config.js`. It uses the project's Supabase URL and publishable key. A publishable key is designed for browser use; never place a Supabase `service_role` key or other secret key in frontend code or commit one to this repository.

In the Supabase dashboard, open **Authentication → URL Configuration**:

1. Keep the **Site URL** set to the production application URL: `https://task-log-atf.netlify.app`.
2. Under **Redirect URLs**, allow the production URL, for example `https://task-log-atf.netlify.app/**`.
3. For local testing, add the local development URL separately, for example `http://localhost:8000/**`. If using VS Code Live Server, add its actual local URL pattern as well.
4. Under **Authentication → Providers**, ensure Email sign-in is enabled.
5. If email confirmation is enabled, users must confirm the link sent to their email address before signing in.

Do not replace the production Site URL with localhost when doing local development. Add localhost as an additional allowed Redirect URL instead.

## Database

The application uses these Supabase tables:

- `profiles` — account profile information.
- `task_lists` — task lists owned by users.
- `tasks` — tasks associated with their owner and list.

Row Level Security is enabled on all three tables. Policies restrict users to their own records. The tasks table also uses a database relationship that ties each task to a list owned by the same user.

## Progressive Web App

The app is served over HTTPS on Netlify. On supported browsers, use the browser's install option or prompt to add Task Log to the home screen. The manifest defines the app's name, display mode and icons. The service worker caches the application shell and static assets and displays an offline fallback when the app cannot reach the network.

Authentication and Supabase database operations require an internet connection. The service worker does not cache private task data or Supabase API responses.

## Project structure

```text
task-log/
├── index.html
├── README.md
├── manifest.webmanifest
├── offline.html
├── sw.js
├── css/
│   ├── variables.css
│   ├── global.css
│   ├── dashboard.css
│   ├── components.css
│   └── responsive.css
├── js/
│   ├── config.js
│   ├── app.js
│   ├── auth.js
│   ├── data.js
│   ├── lists.js
│   ├── tasks.js
│   ├── theme.js
│   ├── utils.js
│   └── pwa.js
└── assets/
    ├── logo/
    ├── icons/
    └── images/
```

## Security notes

- Passwords are handled by Supabase Authentication; the application does not store plaintext passwords.
- The frontend uses only the Supabase publishable key.
- Database access is protected by Row Level Security. Do not disable RLS or expose a service-role key in the browser.

## Hosting

The production application is hosted on Netlify: https://task-log-atf.netlify.app/
