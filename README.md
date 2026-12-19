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

Implementation and verification took approximately 9 minutes with AI assistance, excluding planning. The local workflow finished before the one-hour checkpoint. Both queues, filtering, decisions, persistence and failure handling work. The remaining submission step is to publish and share the repository. Authentication, bulk actions, undo, notifications and deployment are outside the exercise.

Codex generated the Laravel endpoints, React interface and tests. Verification included five passing tests with 21 assertions, a production build and Chrome checks at desktop and mobile widths. The browser test simulated an HTTP 500, checked that the original status remained visible, then confirmed a successful decision after reload. The initial React plugin choice required a newer Vite version, so the project uses the compatible plugin major version 5 with Vite 7.
