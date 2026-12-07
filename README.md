# ZHR Planner

API for a scout troop work plan for a trip. The troop leader writes the plan, the hufiec command reviews it, and the regional commandant can see every plan.

This is the backend of an engineering thesis. The frontend in `web/` is still in progress.

## Architecture

One ASP.NET Core project (.NET 10). Layers are folders, not separate projects.

```text
HTTP  →  Controllers  →  Services (rules)  →  AppDbContext  →  PostgreSQL
                ↘ Dtos + Mappings
Domain (entities and enums) does not know HTTP
```

Simple create and read stay in the controller. Rules that need a decision live in services: who can see a plan, goal coverage, status changes, and login.

Goal coverage is calculated on every read and is not stored. A goal is covered when the sum of activity weights is at least 10. The percent is that sum times 100, divided by 10, and it never goes above 100.

Two design patterns:

- **Memento** for plan versions. `WorkPlan.CreateSnapshot()` makes an immutable `WorkPlanSnapshotContent`, `WorkPlanSnapshotService` keeps it as `jsonb` and never changes it. A review note points to the version komenda was reading.
- **Observer** for status changes. `WorkPlanStatusService` publishes `WorkPlanStatusChanged` through `WorkPlanStatusPublisher`. `SnapshotOnSubmitObserver` keeps a version on every send, `NotificationObserver` tells the person with the next move. Observers only add rows, the service saves everything in one `SaveChangesAsync`. A new reaction is one new class and one line in `Program.cs`.

## Schedule

The schedule is a grid. Rows are the days of the trip. Columns are three fixed blocks: `First`, `Second` and `Evening`. Blocks have no fixed hours, the daily schedule stays one text field.

An activity covers a range of cells: `startDate` + `startBlock` to `endDate` + `endBlock`. A hike can take many blocks or days. `startTime` and `endTime` are optional. `order` is the place inside the start cell, and without it the activity goes last there. The activity list is sorted by day, block of the day, `order` and id.

A review note can point at one cell (`date` + `block`, also an empty cell), at an activity, or at the whole plan. `isRoundComment` marks the comment that comes with `request-changes`.

## Run it locally

You need the .NET 10 SDK and Docker.

Database:

```bash
docker compose up -d db
```

API on the host. In Development the start calls `MigrateAsync` and the seeder:

```bash
cd ZHRPlanner.Api
dotnet run --launch-profile http
```

The API listens on `http://localhost:5045`.

Everything in Docker (API on port 8080, database on the Compose network):

```bash
docker compose up -d --build
```

The API container in this file uses `ASPNETCORE_ENVIRONMENT=Development`, so it also applies migrations and creates test accounts. Do not use that setting on a server.

Passwords and the JWT key in `docker-compose.yml` and `appsettings.Development.json` are for local development only.

## Development accounts

These passwords exist only in local Development. They are not created in production. Do not use the JWT key from `appsettings.Development.json` on a server.

| Email | Password | Role |
|---|---|---|
| `druzynowy@example.com` | `dev-druzynowy` | leader of the sample troop |
| `komenda@example.com` | `dev-komenda` | hufiec command of the sample hufiec |
| `komendant@example.com` | `dev-komendant` | regional commandant, sees every plan |

Login: `POST /api/auth/login` with `email` and `password`. Later requests use the header `Authorization: Bearer <token>`.

Anyone can make an account (`/rejestracja`). A new account is a leader without a troop, so it sees no plans. Komenda hufca or the commandant gives it a troop and a role in "Użytkownicy". The change works after the next login, because the troop sits in the token.

## Roles

- **Druzynowy** creates and edits plans of their own troop while the plan is a draft or came back for changes. They send the plan (`submit`).
- **KomendaHufca** sees plans of troops in their hufiec. They can send a plan back for changes, approve it, and write a remark on an activity, a schedule cell or the whole plan while the plan is submitted or sent back for changes.
- **KomendantChoragwi** sees every plan. They do not approve plans.

A plan you cannot see returns 404. A plan you can read but not change returns 403. A submitted or approved plan is locked, so an edit returns 409.

## Endpoints

Resources are plural. A child sits under the plan: `/api/workplans/{id}/goals`.

| Method | Path | What it does |
|---|---|---|
| POST | `/api/auth/login` | token |
| POST | `/api/auth/register` | open sign up, the account sees no plans until komenda gives it a troop |
| GET, PUT | `/api/auth/me` | my account, change the name and the nickname |
| POST | `/api/auth/change-password` | change my password |
| GET, POST, PUT, DELETE | `/api/users` and `/api/users/{id}` | accounts, only komenda (own hufiec) and the commandant |
| PATCH | `/api/users/{id}/active` | block or unblock an account |
| GET, POST | `/api/hufce` | hufce (the commandant creates one) |
| GET, POST | `/api/troops` | troops |
| GET, POST, PUT, DELETE | `/api/workplans` and `/api/workplans/{id}` | plans |
| POST | `/api/workplans/{id}/submit` | send the plan |
| POST | `/api/workplans/{id}/request-changes` | send it back for changes |
| POST | `/api/workplans/{id}/approve` | approve |
| GET, POST, PUT, DELETE | `/api/workplans/{id}/goals` | goals |
| GET, POST, PUT, DELETE | `/api/workplans/{id}/activities` | activities with a responsible person (staff or free text) and a list of `steps`, each step can have `goals` with a weight 1 to 5 that count for coverage |
| GET, POST | `/api/workplans/{id}/activities/{activityId}/attachments` | list PDF files, or send one as `multipart/form-data` field `file` (PDF only, up to 5 MB, 10 per activity) |
| GET, DELETE | `/api/workplans/{id}/activities/{activityId}/attachments/{attachmentId}` | download or delete one file |
| POST | `/api/workplans/{id}/activities/{activityId}/notes` | add a remark to an activity while the plan is submitted |
| POST | `/api/workplans/{id}/notes` | add a remark to a cell (`date` + `block`) or to the whole plan |
| GET | `/api/workplans/{id}/reviews` | review rounds, newest first |
| PUT | `/api/workplans/{id}/notes/{noteId}/reply` | leader answers a remark, it stays open (`reply`, up to 500) |
| PATCH | `/api/workplans/{id}/notes/{noteId}/addressed` | leader closes a remark, with or without text, the answer stays |
| GET, POST | `/api/workplans/{id}/activities/{activityId}/goals` | list links, or add one (`goalId` in the body) |
| GET, PUT, DELETE | `/api/workplans/{id}/activities/{activityId}/goals/{goalId}` | one link and its weight |
| GET | `/api/workplans/{id}/goal-coverage` | coverage percent |
| GET, POST, PUT, DELETE | `/api/workplans/{id}/patrols` | patrols: name, headcount, notes and `leaderName` (first name or nickname of the patrol leader, never a full name) |
| GET, POST, PUT, DELETE | `/api/workplans/{id}/tasks` | staff to do items, each for one staff member and maybe one activity, the leader changes them in every status |
| PATCH | `/api/workplans/{id}/tasks/{taskId}/done` | tick a task |
| GET, POST, PUT, DELETE | `/api/workplans/{id}/materials` | plan notes and links (`kind`: `Note` or `Link`, links only `http`/`https`) |
| POST | `/api/workplans/{id}/materials/files` | send a plan file as `multipart/form-data` field `file` (PDF, JPG or PNG, up to 5 MB, 20 per plan) |
| GET | `/api/workplans/{id}/materials/{materialId}/file` | download a plan file |
| GET, POST, PUT, DELETE | `/api/workplans/{id}/staff` | adult staff of the trip: `Komendant`, `Obozny`, `Metodyczny`, each with a `color` from a fixed palette of 8 |
| GET | `/api/workplans/{id}/summary` | plan summary |
| GET | `/api/workplans/{id}/versions` | plan versions, newest first. Every send to komenda keeps one, they are never changed or deleted |
| GET | `/api/workplans/{id}/versions/{version}` | one version as it was sent |
| GET | `/api/workplans/{id}/versions/current` | the plan now in the same shape as a version, not saved, for a compare |
| GET | `/api/notifications` | my 50 newest notifications about status changes |
| PATCH | `/api/notifications/{id}/read` | mark one as read, a second call changes nothing |
| POST | `/api/notifications/read-all` | mark all as read |

Request examples are in `ZHRPlanner.Api/ZHRPlanner.Api.http`.

## Tests

Unit tests (`ZHRPlanner.Api.Tests`) do not use a database. They check allowed status changes, the coverage percent, schedule rules and sorting, who can see or edit a plan, and who can add or address a review note.

```bash
dotnet test ZHRPlanner.Api.Tests
```

Integration tests (`ZHRPlanner.Api.IntegrationTests`) start the whole API in memory and use a real PostgreSQL. They need the database from Docker Compose:

```bash
docker compose up -d db
dotnet test
```

The tests drop and create their own database `zhrplanner_integration`, so your development data stays untouched. They log in with the development accounts. To use another server, set `ZHRPLANNER_TEST_DB` to a connection string. CI runs PostgreSQL 17 as a service and runs both test projects. A second CI job checks the web app in `web/`: `npm ci`, lint, typecheck, Vitest and the production build.

## Production

Do not set `Development`. The JWT key, issuer, audience, and connection string must come from environment variables, not from a file in the repository:

```text
ASPNETCORE_ENVIRONMENT=Production
ConnectionStrings__DefaultConnection=...
Jwt__Issuer=...
Jwt__Audience=...
Jwt__Key=...   # at least 32 characters
```

The API does not start when the key is shorter than that. `dev-*` accounts are created only in Development. In production the first commandant account has to be put in the database by hand, then komenda and the commandant create and assign the other accounts. Open registration makes accounts without access.

## Future development

- a limit of login and register tries (rate limiting)
- a blocked account loses access at once, today its token still works until it expires
- password reset by email
- a notification bell in the web app, the API for notifications is ready (`/api/notifications`)
- a print view of the schedule for the trip (one page per day)
