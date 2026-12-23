# Neon pre-migration inventory

Read-only inventory of the configured database, collected on 2026-12-23 before any migration. The inventory session and table export set `default_transaction_read_only = on` before reading.

## Target

- Host: `ep-long-salad-b5b1ijgd-pooler.c-7.us-east-2.aws.neon.tech`
- Database: `neondb`
- Provider: Neon PostgreSQL
- Project ID / branch name: not available in repository config

## Public table row counts

Initial counts came from `pg_stat_user_tables.n_live_tup`. The subsequent read-only CSV export ran `COUNT(*)` for each public base table; its exact per-table counts and file hashes are in the export manifest.

| Table | Estimated rows |
| --- | ---: |
| `approval_step` | 118 |
| `auth_group` | 0 |
| `auth_group_permissions` | 0 |
| `auth_permission` | 76 |
| `clubs_club` | 5 |
| `clubs_clubmember` | 0 |
| `django_admin_log` | 0 |
| `django_content_type` | 19 |
| `django_migrations` | 41 |
| `django_session` | 0 |
| `events_documentsnapshot` | 15 |
| `events_eventbroadcastmessage` | 12 |
| `events_eventregistration` | 2 |
| `events_eventreport` | 0 |
| `events_eventrequest` | 30 |
| `events_venueinchargerequest` | 0 |
| `notifications_notification` | 3 |
| `role` | 7 |
| `users_user` | 13 |
| `users_user_groups` | 0 |
| `users_user_user_permissions` | 0 |
| `venues_tag` | 12 |
| `venues_venue` | 6 |

The export contains 223 rows in application tables and 136 auth/Django migration/content-type rows (359 total).

## Data profile

- Event requests: 16 approved, 9 pending, 5 rejected.
- User accounts: 13 total; role counts are Club Admin 2, Club Advisor 2, College Admin 1, Event In-Charge 1, HRD 2, Principal 2, Student 1, Venue Coordinator 2.
- User email domains by count: `college.edu` 7, `hive.test` 5, `apextech.edu` 1. No individual addresses or user names were included in this report.
- Documents: 15 document snapshot rows, 118 approval history rows, 12 venue tag rows.

The `hive.test` accounts look test-like. The remaining accounts and populated approved/pending/rejected events may be seed or operational data; this inventory does not establish provenance. Treat the database as containing data worth protecting.

## Existing migration state

Applied event migrations run through `events.0013_eventregistration_answers`; notification migrations through `notifications.0002_initial`; venue migrations through `venues.0003_tag_hold_expires_at`. No `adminops` migrations are recorded.

## Branch and backup status

No Neon branch has been created yet. Neon supports child branch creation generally, but project-specific branch/quota status cannot be inspected without project/API access. There is no Neon API key or project ID in the repo/environment, and no `neon` or `pg_dump` executable is installed.

A read-only, data-only export was created at `backend/backups/neon-pre-migration-2026-12-23/`; it is gitignored. The export has 23 CSV files, 359 rows total, and 216,159 bytes. Manifest SHA-256: `7DF1FFCE3AC767060CECF2961763A93B8A3085EC3FA4DC1945F01BC7C89B44B2`. It contains account/event data and should be handled as sensitive. It does not replace the schema migrations or a Neon branch.

No schema migration has been applied.
