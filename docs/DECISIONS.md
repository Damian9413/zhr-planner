# Decisions log

Log of design decisions and changes in the ZHR Planner project.
Each entry: what was decided, why, and what it means for the project.
This file is the base for the "Design" and "Summary" chapters of the thesis.

New entries go at the bottom. Old entries are not edited. If a decision changes, add a new entry that says which one it replaces.

---

## 2026-10-07 · D1 · Tech stack: ASP.NET Core + EF Core + PostgreSQL + Docker
- **Decision:** backend in C# / ASP.NET Core Web API (controllers), EF Core, PostgreSQL, Docker Compose. React + TypeScript frontend later.
- **Why:** the project is also a CV project for a Junior .NET Developer role. I already use Node.js at work, so .NET gives new, useful skills.
- **Consequence:** backend written by hand with full understanding. Frontend can be written with AI help, but with code review.

## 2026-10-07 · D2 · Gemini API as one narrow feature
- **Decision:** Gemini only suggests activities for a group and a goal. One endpoint, planned at the end.
- **Why:** AI is an extra, not the core of the thesis.
- **Consequence:** API key only on the backend (never in the repo or frontend), hidden behind an interface, no personal data about minors sent to the model.

## 2026-10-11 · D3 · Goals belong to one work plan
- **Decision:** a goal is created inside a work plan. No shared goal catalog.
- **Why:** KISS. Each trip has its own goals.
- **Consequence:** a shared catalog goes to "Future development".

## 2026-10-11 · D4 · No Day entity
- **Decision:** activities have their own date and start/end time.
- **Why:** a Day entity adds a table and endpoints without real value.

## 2026-10-11 · D5 · Daily schedule as one text field
- **Decision:** `WorkPlan.DailySchedule` is a text field (max 4000) filled in by the staff.
- **Why:** I considered a separate entity with hours. It was too much work for little value.
- **Consequence:** the entity version goes to "Future development" in the README.

## 2026-10-11 · D6 · Activity ↔ Goal link with weight 1–5
- **Decision:** many-to-many through `ActivityGoal` with `Weight` (1–5). Composite primary key (`ActivityId`, `GoalId`).
- **Why:** one activity can work for many goals, and in a different degree. The composite key blocks linking the same pair twice.

## 2026-10-11 · D7 · Goal coverage threshold = 10, calculated on read
- **Decision:** a goal is covered when the sum of weights from linked activities is at least 10 (first idea was 5). Coverage % = min(sum / 10, 100%). Goals below the threshold are highlighted.
- **Why:** with weights 1–5 a goal needs at least two strong activities. The value is calculated every time it is read and never saved, so there is one source of truth.

## 2026-10-11 · D8 · Reviewer feedback as one field
- **Decision:** `Activity.ReviewerFeedback` is one text field, not a comment history.
- **Why:** KISS. Comment history goes to "Future development".

## 2026-10-11 · D9 · No participants and no personal goals in the MVP
- **Decision:** no list of scouts and no goals assigned to a single scout.
- **Why:** these are personal data of minors (GDPR / RODO). Storing them needs extra security and legal work.
- **Consequence:** described in the thesis as a limitation and a future direction.

## 2026-10-11 · D10 · Trip rules and trip types
- **Decision:** a trip cannot last one day (`StartDate` must be before `EndDate`). Trip types: WinterCamp, ScoutCamp, JuniorScoutCamp, WeekendCamp, Expedition. Theme and general trip goal are not in the entity for now.

## 2026-11-01 · D11 · Enums stored as text in the database
- **Decision:** `HasConversion<string>()` for `TripType`, `WorkPlanStatus`, `GoalCategory`.
- **Why:** the database is easier to read, and changing the order of enum values does not break old data.

## 2026-11-01 · D12 · docker-compose.yml instead of `docker run`
- **Decision:** the database is started from `docker-compose.yml` kept in the repo.
- **Why:** the environment can be repeated on any computer with one command.

## 2026-11-21 · D13 · DTOs instead of entities in the API
- **Decision:** `CreateXRequest` and `XResponse` records for every resource. Entities never leave the API.
- **Why:** the client cannot set fields like `Id`, `Status` or navigation properties. No JSON loops. The API contract does not change when the database changes.

## 2026-11-21 · D14 · Validation in layers (defense in depth)
- **Decision:**
  - one field: attributes in the DTO (`[Required]`, `[MaxLength]`, `[Range]`);
  - many fields of one object: `IValidatableObject.Validate` in the DTO;
  - needs the database: controller check with `ModelState` + `ValidationProblem()` (400);
  - the same length limits in the database (`HasMaxLength` + migration).
- **Why:** the client gets a clear 400 error, and the database blocks bad data even if it does not come through the API.

## 2026-11-21 · D15 · Required value types are nullable in request DTOs
- **Decision:** `[Required] TripType? TripType`, `[Required] DateOnly? StartDate`, `[Required] int? TroopId`.
- **Why:** without `?` a missing field gets a default value (`WinterCamp`, `0001-01-01`, `0`) and `[Required]` does not catch it.

## 2026-11-21 · D16 · Enums as text in JSON
- **Decision:** `JsonStringEnumConverter` in `Program.cs`.
- **Why:** `"WinterCamp"` is readable, `0` is not. An unknown value (e.g. `"Holiday"`) gives 400 automatically.

## 2026-11-21 · D17 · New work plan always starts as Draft
- **Decision:** the server sets `Status = Draft`. The client cannot send a status.
- **Why:** a plan cannot skip the review. The status changes only through the approval flow.

## 2026-11-21 · D18 · Mapping in extension methods
- **Decision:** `ToResponse()` in the `Mappings` folder, one class per entity.
- **Why:** DRY (one place for mapping) and SRP (the entity does not know about the API).
- **Trade-off:** EF Core cannot translate `ToResponse()` to SQL, so `GetAll` loads full rows and maps them in memory. OK for small tables.

## 2026-11-22 · D19 · Nested routes for child resources
- **Decision:** `/api/workplans/{workPlanId}/goals` (later also activities). `workPlanId` is in the URL, not in the body.
- **Consequence:** a missing parent in the URL gives 404 (wrong address), not 400. `GetById` checks both ids, so you cannot read a goal from another plan by changing the URL.

## 2026-11-22 · D20 · Activities across midnight not supported (proposal)
- **Decision:** an activity must end after it starts on the same day.
- **Why:** KISS. A night game (e.g. 23:00–01:00) has to be split into two entries.
- **Consequence:** goes to "Future development".

## 2026-12-05 · D21 · Layered architecture in one project
- **Decision:** keep one project `ZHRPlanner.Api` with layers as folders: `Controllers`, `Services`, `Data`, `Domain`, `Dtos`, `Mappings`. Simple CRUD stays in controllers. Business logic (goal coverage, status flow) goes to `Services`.
- **Why:** Clean Architecture with 4 projects would need a big refactor of code that already works, and the deadline is close. Layers by folders still separate responsibilities.
- **Consequence:** pure calculations (coverage %) are separate methods without database access, so they can be tested with xUnit. A split into projects goes to "Future development".

## 2026-12-05 · D22 · Code comments style
- **Decision:** comments in short simple English, only above methods and business rules, no XML doc comments.
- **Why:** the repo is read by recruiters, and comments should help, not repeat the code.

## 2026-12-05 · D23 · Goal category Staff
- **Decision:** add `Staff` to `GoalCategory`, next to `Scouting` and `Methodological`. It means goals for the troop staff ("cele dla komendy").
- **Why:** in the survey, goals for the staff were one of the parts that made people plan more (3 of 9 answers). The app had no category for them.
- **Consequence:** no database migration. Enums are stored as text (D11), so a new value fits in the existing column. The code change comes after Activities.

## 2026-12-05 · D24 · Troop characteristics on the work plan
- **Decision:** optional `Characteristics` on `WorkPlan`, max 2000 characters. A short description of the troop and what it needs before this trip.
- **Why:** the survey named characteristics as useful (3 of 9 answers). The field sits on the work plan, not on the troop, because the group changes between trips.
- **Consequence:** request DTO, response DTO, mapper, controller assignment, `HasMaxLength(2000)` in `AppDbContext`, and migration `AddWorkPlanCharacteristics`. The field order in `WorkPlanResponse` and the mapper must match. The code change comes after Activities, in its own commit, separate from D23.

## 2026-12-05 · D25 · Activity and goal link checked in a service
- **Decision:** `ActivityGoalLinkService` checks that the activity and the goal belong to the same work plan and that the pair is not already linked. It returns a status. The controller turns that status into 404, 400, or 409.
- **Why:** rule R6 needs the database. The service stays free of HTTP codes, so the same checks can be explained and tested without a web request.
- **Consequence:** first service in the project. It is registered in `Program.cs` with `AddScoped`. No migration, because the `ActivityGoals` table and its composite key already exist.

## 2026-12-05 · D26 · Goal coverage is a read-only report
- **Decision:** `GET /api/workplans/{workPlanId}/goal-coverage` returns each goal with `weightSum`, `percent` and `isCovered`. `GoalCoverageService` sums weights in the database. `GoalCoverageCalculator` turns that sum into a percent. Nothing is stored.
- **Why:** D7 says the percent is calculated on every read, so there is one source of truth. The math has no database access, so a unit test can call it with plain numbers.
- **Consequence:** a missing plan returns 404. A plan with no goals returns 200 and an empty list. No migration.

## 2026-12-05 · D27 · Patrols without personal data, plus a plan summary
- **Decision:** add `Patrol` to a work plan: name, number of people, and notes about the patrol. No names of scouts. A summary of the plan shows the total number of people, the patrols, and plan statistics.
- **Why:** leaders want to see how many people go and how they are split into patrols. The survey also asked for a patrol table. Data minimization (GDPR art. 5): we keep only numbers and patrol-level notes, not personal data of minors.
- **Consequence:** this extends D9. A full list of participants stays in Future development and needs a legal analysis (consents, access, retention).

## 2026-12-05 · D28 · Work plan status changes go through three actions
- **Decision:** status changes only through `submit`, `request-changes` and `approve`. `WorkPlanStatusFlow.CanChange` allows four transitions. `WorkPlanStatusService` loads the plan and saves the new status. A forbidden jump returns 409. A missing plan returns 404.
- **Why:** the client must not set `Status` on create, and a plan must not skip review. The allowed pairs stay in one method with no database, so a unit test can check them with plain enum values.
- **Consequence:** roles are not checked yet. `Druzynowy` and `KadraSprawdzajaca` arrive with JWT. No migration, because `Status` is already a text column.

## 2026-12-05 · D29 · Komenda hufca sees its hufiec, the commandant sees all
- **Decision:** roles are `Druzynowy`, `KomendaHufca` and `KomendantChoragwi`. A troop belongs to one `Hufiec`. A leader sees and edits only their troop. Komenda hufca sees plans of troops in its hufiec, because someone other than the hufcowy can review them. The chorągiew commandant sees every plan and does not approve them. Login is JWT. The signing key stays in configuration.
- **Why:** `KadraSprawdzajaca` was one vague reviewer. The real split is the hufiec command versus the chorągiew command.
- **Consequence:** this replaces the role name from the security notes. A hidden plan returns 404. A visible plan that the caller cannot edit returns 403. Development seeds three accounts. No public registration.

## 2026-12-05 · D30 · A leader can edit a plan only in draft or after changes are requested
- **Decision:** `PlanAccess` returns `Edit` only when the leader owns the troop and the plan status is `Draft` or `ChangesRequest`. `Submitted` and `Approved` return `Locked`, which the API turns into 409. `submit`, `request-changes` and `approve` do not use that lock.
- **Why:** a reviewer must approve the plan that was sent. Later edits would change a plan that was already checked.
- **Consequence:** reading a locked plan still returns 200. Writing goals, activities, patrols or links returns 409 with the detail "plan is submitted or approved, editing is locked".

## 2026-12-05 · D31 · Development startup migrates and seeds a sample troop
- **Decision:** in Development the API runs `MigrateAsync` before the seeder. If there is no troop, the seeder creates "Drużyna przykładowa" in the first hufiec and sets `druzynowy@example.com` `TroopId` to it.
- **Why:** a fresh database has hufce from the migration but no troop. The leader could not post a work plan because `TroopId` was null.
- **Consequence:** starting the API in Development applies pending migrations. Production should still set the JWT key from the environment and should not rely on the sample accounts.

## 2026-12-05 · D32 · Leaders can update and delete while a plan is editable
- **Decision:** PUT and DELETE exist for work plans, goals and activities. DELETE also exists for an activity-goal link. They use `PlanAccess.Writing`, so they work only in `Draft` and `ChangesRequest`. Deleting a goal or an activity deletes its links. Deleting a hufiec that still has troops, or a troop that still has work plans, is rejected by the database (`DeleteBehavior.Restrict`).
- **Why:** the correction loop needs edit and delete, and a parent must not disappear while children still point at it.
- **Consequence:** one access check (`Reading` / `Writing`) is used by every controller. Date and time order rules live in `ScheduleRules`, shared by create and update requests.

## 2026-12-05 · D33 · Update requests do not move a plan to another troop
- **Decision:** updating a work plan no longer accepts `TroopId`. Goals and activities use one request type for create and update (`GoalRequest`, `ActivityRequest`). A plan can be deleted only while it is `Draft`. Changing a link weight is a PUT. Every 403 and 409 is a problem response with a short detail. Date order rules live in `Domain/Rules` and name the fields with `nameof`.
- **Why:** a leader should fix the text and the dates, not move the plan to another troop during review. One request type avoids two copies of the same validation. Deleting a reviewed plan would throw away the review.
- **Consequence:** `ChangesRequest` can still be edited, but delete returns 409 with "plan was already reviewed, it cannot be deleted". `Submitted` and `Approved` still return the edit lock from D30.

## 2026-12-05 · D34 · Reviewer feedback is written only on a submitted plan
- **Decision:** `PUT /api/workplans/{workPlanId}/activities/{id}/feedback` is for `KomendaHufca` and only while the plan is `Submitted`. The leader sees `ReviewerFeedback` on the activity and cannot set it. `request-changes` may also save an optional `ReviewComment` on the work plan, max 1000 characters.
- **Why:** sending a plan back without saying what to fix leaves the leader guessing. The note belongs to the review, not to the leader's edit form.
- **Consequence:** feedback on a draft, on a plan back for changes, or on an approved plan returns 409. A leader who calls the feedback route returns 403.

## 2026-12-05 · D35 · A duplicate saved at the same time returns 409
- **Decision:** an unhandled database error becomes a problem response without a stack trace. A unique violation (Postgres `23505`) returns 409. Other unexpected errors return 500. `ActivityGoal.Weight` has a check constraint from 1 to 5. Lists are ordered: activities by date and start time, goals and patrols by name, work plans by start date.
- **Why:** two requests can both pass the "does this name exist" check and the second one used to crash with 500. The weight limit should hold even if a request skips the API check.
- **Consequence:** the client can tell a name clash from a real server failure. Sorting does not change status codes.
