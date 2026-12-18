# Viva Cheat Sheet

## Request flow

1. A student or administrator opens a React page.
2. The page uses the small `api.js` helper and browser `fetch` to call a REST endpoint under `/api`.
3. During development, Vite forwards `/api` to Express. In a production build, Express serves both the compiled client and API on port 3000.
4. Express parses JSON and checks the session and role where needed.
5. A route runs a parameterized SQLite query with `better-sqlite3`, then returns JSON.
6. React updates its state from that JSON. The browser does not reload for navigation.

## What each main file does

- `package.json`: one dependency list and the requested development, production, test, reset, and export commands.
- `vite.config.js`: development proxy and build output settings.
- `index.html`: local Vite entry point and application title; it uses no external asset links.
- `server/app.js`: creates the Express application, sessions, API routers, static hosting, and JSON errors.
- `server/server.js`: starts the app on port 3000 (or `PORT`).
- `server/db.js`: opens SQLite, enables foreign keys, and initializes schema and sample data on first run.
- `server/database/schema.sql`: defines exactly four tables and their constraints.
- `server/database/seed.sql`: demo users, five categories, sample complaints, and initial/status-change history.
- `server/routes/auth.js`: student registration, login, logout, and current-session lookup.
- `server/routes/complaints.js`: categories, student submission, own list, and owner-only complaint detail.
- `server/routes/admin.js`: administrator filtering, complaint detail/status changes, and summary counts.
- `server/middleware/auth.js`: rejects unauthenticated requests and enforces the two roles.
- `server/scripts/reset-db.js`: removes only the configured database file and its SQLite sidecars, then initializes it again.
- `server/scripts/export-db.js`: creates a SQL snapshot of tables and rows.
- `server/tests/api.test.js`: exercises the API using Node's built-in test runner and a temporary database.
- `client/src/main.jsx`: mounts the React application and local stylesheet.
- `client/src/App.jsx`: role-aware navigation, protected routes, dashboards, and shared UI.
- `client/src/api.js`: same-origin fetch requests and consistent API error handling.
- `client/src/pages/`: login, registration, student complaint, administrator complaint, detail, and summary screens.
- `client/src/styles.css`: handwritten responsive styling and print rules.
- `docs/`: progress template, constraints, test cases, and required report screenshots.

## Sessions and access control

After login, Express stores the user's ID, name, email, and role in an `express-session` session. The session identifier is sent as an HTTP-only, same-site cookie; the browser sends it automatically for the same-origin API. Passwords are stored as bcrypt hashes. Middleware protects each route on the server, and React also redirects or displays a 403 page for a better user experience. The server check is the actual security boundary.

## Why SQLite?

SQLite is one local database file, so a small campus demonstration can run without installing or managing a separate database server. Foreign keys and `CHECK` constraints protect the key relationships and allowed status/role/priority values. All user-supplied SQL values use parameters.

## Why React and Express?

React makes the form, list, status, and summary screens interactive without page reloads. Express provides a small JavaScript REST API and serves the production build on the same port. Using JavaScript on both sides keeps this three-day project straightforward to explain.

## How the twelve exam limitations are met

1. **Three-day duration:** the progress log is split into Day 1, Day 2, and Day 3 with blanks for actual work; no dates or hours are invented.
2. **Three functional modules:** M1 authentication/access, M2 student complaint management, and M3 admin management/reports.
3. **One database type:** one SQLite file managed by `better-sqlite3`, with no other data store.
4. **Two roles:** the only allowed roles are student and admin.
5. **Four tables:** users, categories, complaints, and status history; no other table is created.
6. **No AI or automation:** no AI service, third-party automation, watcher, or CI tool is included.
7. **Offline application:** no external API, cloud service, CDN, Google Font, icon library, or analytics; install dependencies once, then run locally.
8. **Working functions:** register/login/logout, submit and track complaints, update status, filter records, and generate counts.
9. **Explainable implementation:** small files, plain JavaScript, React state/effects, direct SQL, and concise comments only where helpful.
10. **Two additional features:** priority and per-complaint status history only.
11. **Progress and evidence:** a progress template and exact screenshot checklist are included.
12. **Six tests:** the Node test suite covers three successful requests and three negative cases, including role protection.

## Fifteen likely viva questions

1. **What problem does the project solve?** It records campus facility complaints and lets students see progress while an administrator manages them.
2. **What are the three modules?** Authentication/access control, student complaint management, and admin management/reports.
3. **Why are there four database tables?** They represent users, controlled categories, complaints, and each status-history event.
4. **How is a complaint linked to its student?** `complaints.user_id` is a foreign key to `users.id`.
5. **How is the student role assigned?** Registration inserts the fixed `student` role; the registration endpoint never accepts a role from the request.
6. **How is the administrator account created?** First-run seed data creates the sole demo admin; public registration cannot create admins.
7. **Are passwords saved as plain text?** No, `bcryptjs` hashes them before storage and compares hashes during login.
8. **What is a session cookie?** A browser-held session identifier that Express uses to find the logged-in user state on later requests.
9. **What stops a student from opening admin APIs?** `requireRole('admin')` checks the server-side session role and returns 403.
10. **How do students avoid seeing another student's complaint?** The detail route compares the record owner ID with the authenticated student's ID.
11. **How does the system remember a status change?** One transaction updates the complaint and inserts a corresponding status-history row.
12. **Why use parameterized SQL?** It keeps input values separate from SQL syntax and avoids building queries by concatenating user input.
13. **How are filters combined?** The admin route builds fixed SQL conditions and supplies each filter value separately as a parameter.
14. **Where does the app run in production?** Express serves the built React assets and JSON API from one local port.
15. **How are tests kept separate from demo data?** Each test run creates a SQLite database in the operating system's temporary directory and deletes it afterward.
