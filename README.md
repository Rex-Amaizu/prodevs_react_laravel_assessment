# ProDevs applicant review

A single recruiter can select a role, filter applications by status and make a final decision on each new application. The two queues contain eight fictional applicants each. No assessment starter or sample data was available, so this project starts from the standard Laravel skeleton.

## Run locally

Tested with PHP 8.4, Composer 2, Node 24 and npm 11. Enable PDO SQLite, SQLite3, mbstring, OpenSSL, fileinfo, curl and zip. Run these commands in the repository root on a fresh checkout.

```sh
composer install
php -r "if (!file_exists('.env')) copy('.env.example', '.env');"
php artisan key:generate
php -r "if (!file_exists('database/database.sqlite')) touch('database/database.sqlite');"
php artisan migrate --seed
npm ci
npm run build
php artisan serve
```

Open http://127.0.0.1:8000. For live frontend changes run `npm run dev` in a second terminal. On the configured Windows laptop, double-click `start.cmd` to serve the built app at http://127.0.0.1:8123. To use the local PHP and Composer installation in PowerShell, run the following in that terminal.

```powershell
$env:Path = "$env:USERPROFILE\AppData\Local\Programs\ProDevsPHP;$env:Path"
```

## Verify

Run `php artisan test` for the five feature tests against an in-memory database. Run `npm run build` for TypeScript checks and the production bundle.

1. Switch between Frontend Developer and Backend Developer. Each should show a different set of applicants.
2. Filter to New and shortlist an applicant. The applicant leaves the filtered list. Refresh, select the same role and check Shortlisted.
3. In browser developer tools, switch the network offline and try declining a new applicant. The previous status should remain visible with an error. Reconnect and refresh to verify the saved state.

## Design

Laravel 13 serves React 19 with TypeScript, Tailwind and Vite. The same-origin JSON routes in `routes/api.php` use the web middleware for session and CSRF protection. This local exercise assumes one recruiter and has no login.

- `GET /api/roles` lists roles.
- `GET /api/roles/{role}/applications` restricts results to that role. An optional status query narrows the result. React filters the small role queue locally to keep tab counts available.
- `PATCH /api/applications/{application}/status` accepts a JSON status of Shortlisted or Declined. Invalid values return 422. A single conditional update only matches New records, so duplicate or conflicting decisions return 409 without overwriting a saved decision.

React waits for server confirmation before updating the list. A lost response may hide a successful write, so refreshing reconciles the display with SQLite.

## Delivery notes

Implementation and verification took approximately 1hr 34 minutes with AI assistance, excluding planning. The local workflow finished before the one-hour checkpoint. Both queues, filtering, decisions, persistence and failure handling work.

The project scaffolding and database migrations were created with the assistance of Codex.
Project setup and migration generation were performed using Codex.
Codex was used to initialise the project and generate the required database migrations. I also used codex to write the tests.

I reviewed all AI-generated codes carefully, tested locally, and refined where necessary. I used AI in this project as a productivity tool, final responsibility for correctness and meeting the requirements were ensured by me.

One technical decision I made is I implemented atomic database updates to ensure an application can only transition from New to either Shortlisted or Declined once. This prevents duplicate submissions, simultaneous requests, or stale browser tabs from overwriting an existing decision.

If an application has already been reviewed, the API returns a 409 Conflict response. I chose this approach because it protects data integrity, prevents race conditions, and keeps the implementation simple and efficient without introducing unnecessary complexity.
