# College Admin database migration procedure

## Migration set reviewed

The active College Admin migration set is:

- `events.0014_eventrequest_cancel_reason_eventrequest_cancelled_at_and_more`: cancellation fields and approval audit action values needed by rollback/cancel.
- `events.0015_documentsnapshot_is_void_and_more`: marks a retained final permission document void after cancellation.
- `adminops.0001_initial` through `adminops.0005_roleassignment_previous_role`: admin audit, role assignment lifecycle, academic years, settings, and state snapshots.
- `adminops.0006_database_integrity_guards`: PostgreSQL-only exclusion constraint for academic-year range overlap and insert-only triggers for admin action and approval history.
- `venues.0004_alter_tag_club_alter_tag_event_request_and_more` and `venues.0005_venueblock`: venue history protection and admin maintenance blocks.

The event report/date/document-generation migrations and notification deduplication migration were removed as out of College Admin scope. The user confirmed the configured Neon database is staging. It has not been migrated yet; the user is creating a branch and will set `HIVE_MIGRATION_DATABASE_URL` before branch verification.

## Staging verification

1. Create a Neon branch from the current staging branch in Neon Console. Confirm its host is distinct from the main staging host.
2. Set `HIVE_MIGRATION_DATABASE_URL` in `backend/.env` to the branch connection string. The dedicated `config.neon_branch_settings` module refuses to run unless that variable is present.
3. Inspect the migration plan against the branch first:

   ```powershell
   cd backend
   .\venv\Scripts\python.exe manage.py showmigrations events adminops venues --settings=config.neon_branch_settings
   .\venv\Scripts\python.exe manage.py migrate --plan --settings=config.neon_branch_settings
   ```

4. Apply migrations to the branch, then verify its migration recorder and constraints. Only after the branch check passes, apply the same migrations to staging using the normal settings (which use `DATABASE_URL`) and verify:

   ```powershell
   .\venv\Scripts\python.exe manage.py migrate --settings=config.neon_branch_settings
   .\venv\Scripts\python.exe manage.py showmigrations events adminops venues --settings=config.neon_branch_settings
   # After branch verification, switch to the main staging target:
   .\venv\Scripts\python.exe manage.py migrate
   .\venv\Scripts\python.exe manage.py showmigrations events adminops venues
   ```

5. The PostgreSQL concurrency test needs a separate disposable test URL, not the staging application database. It is currently skipped at the user's direction. When a disposable URL is available, run:

   ```powershell
   $env:HIVE_TEST_DATABASE_URL = '<disposable PostgreSQL URL>'
   .\venv\Scripts\python.exe manage.py test apps.adminops --settings=config.postgres_test_settings
   Remove-Item Env:HIVE_TEST_DATABASE_URL
   ```

Django creates and drops its test database. The configured account must be permitted to create databases, or the test DB name must be pre-created and the local runner adapted to the staging provider's test-database policy.

## Rollback procedure

1. Stop admin writes and take a fresh snapshot before rolling back.
2. Prefer a forward fix when possible. Reversing schema migrations can discard newly written cancellation or void state.
3. If only the document-void extension must be reversed, remove its dependents/code first, then target `events.0014`:

   ```powershell
   .\venv\Scripts\python.exe manage.py migrate events 0014
   ```

4. If cancellation columns must be reversed too, reverse document voiding first, then target `events.0013`:

   ```powershell
   .\venv\Scripts\python.exe manage.py migrate events 0013
   ```

   `adminops.0001` depends on `events.0013` and uses only the base event table, so adminops migrations remain applied.

5. Reverse the venue migration only if its maintenance-block feature must also be removed:

   ```powershell
   .\venv\Scripts\python.exe manage.py migrate venues 0004
   ```

6. Verify migration state, event approval history, cancellation records, document void flags, role assignment history, and venue blocks against the pre-change snapshot before reopening writes.

Do not run these rollback commands until the target has been confirmed as staging and the owner has approved the data consequences.
