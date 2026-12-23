# HIVE College Admin Update Report

## Scope

This work is limited to College Admin controls. Core event submission and approval behavior remains unchanged except for the rollback/cancel methods required by College Admin. The venue conflict-review workflow in the decision addendum is an **other module** and is not included in the active College Admin implementation.

## Changes made

- **College Admin — monitoring and dashboard:** Added a live Operations panel for event monitoring, role assignment, venue maintenance, academic year configuration, platform settings, and audit history. The panel loads and mutates data through APIs. Navigation opens this API-backed panel; the previous mock tabs are no longer exposed in the active admin navigation.
- **College Admin — rollback UI:** Added a stage selector, mandatory reason, explicit confirmation modal, and refresh after action. The backend rejects rollback after Principal approval, checks that the target approval still exists, locks the event, and records the previous/resulting state.
- **College Admin — cancellation:** Allows cancellation of pending or approved requests, requires a reason, and returns 409 for stale/duplicate actions. It retains the request and approval history, releases venue tags, and notifies the Club Admin, assigned faculty, Venue Coordinator, HRD users, and Principal.
- **College Admin — permission document retention:** Cancellation after approval preserves the document reference and marks its snapshot void with actor, timestamp, and reason. Rollback is not allowed after a Principal approval record.
- **College Admin — audit:** Admin audit records are immutable. Cancellation and rollback record actor, time, request, reason, and before/after state. Role assignment, setting, academic-year, and venue-block changes are also audited.
- **College Admin — role lifecycle:** Role assignment and ending are transactional and locked. The prior user role is stored and restored when an assignment ends. Assignments are rejected when the user already has an active assignment or the scoped club/venue already has a holder.
- **College Admin — venue maintenance:** Maintenance blocks are created with a reason under a venue row lock. Approved-event overlaps return 409; pending overlaps are included in the response. Venue deletion is disabled to preserve history.
- **Other module — prior scope drift reverted:** Event submission serializers, event request views/URLs, advisor/supervisor form work, report upload/download, permission-letter generation, notification deduplication, and unrelated user API changes were reverted. Delegation models, endpoints, routing, and frontend API methods were removed.

## Migration diff confirmation

The trimmed active changes are:

- `events.0014`: request cancellation fields and rollback/cancel approval-log action values.
- `events.0015`: void status, timestamp, actor, and reason on an existing document snapshot.
- `adminops.0001`–`0006`: admin audit/settings/academic-year/role-assignment tables and state fields, plus PostgreSQL guards against overlapping academic-year ranges and audit/history mutation. The initial migration contains no delegation table.
- `venues.0004`–`0005`: tag history protection and the College Admin venue maintenance-block table.

`events.0016`–`0019` and `notifications.0003` are absent. The model/migration consistency check reports no pending changes, and Django produced a valid local migration plan.

## Database and staging status

The user confirmed that the configured Neon database is the staging target. A read-only inventory and data-only export were completed; details and manifest hash are in [the pre-migration inventory](docs/neon-pre-migration-inventory.md). No migration has been applied. The user will create a branch and set `HIVE_MIGRATION_DATABASE_URL` before branch migrations. `config.postgres_test_settings` separately requires a disposable `HIVE_TEST_DATABASE_URL`; the user elected to skip that test for now.

## Verification

- Django system check passed.
- Migration consistency check passed; local `migrate --plan` completed.
- Nine College Admin tests discovered: eight passed and the PostgreSQL-only concurrent two-admin test was skipped under SQLite settings.
- React production build passed. Vite reports the JavaScript bundle is larger than its 500 kB warning threshold.

## Remaining work

- **College Admin:** Run the PostgreSQL concurrency test using a confirmed disposable PostgreSQL test URL.
- **College Admin:** Apply and verify migrations in staging after its URL is confirmed; follow [the migration and rollback procedure](docs/college-admin-migrations.md).
- **College Admin:** Complete browser/API acceptance checks for all Operations panel sections and ensure deployed API routes and permissions match the UI.
- **Other module:** Conflict-review submission and Venue Coordinator exception/reject/suggest/revise decisions from the addendum remain outside this College Admin change set.
