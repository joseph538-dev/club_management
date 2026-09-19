# Hive — Backend Build Prompt (for Copilot)

I'm building "Hive," a college club management system. The frontend (React) is already built with mock/debug role-switching (Club Admin, Club Advisor, Event In-Charge, Venue Coordinator, HRD Cell, Principal, College Admin, Student). I now need the backend.

## Stack

Django + Django REST Framework, PostgreSQL hosted on Neon. Store the Neon connection string and any other secrets (Django `SECRET_KEY`, JWT signing key, etc.) in a `.env` file loaded via `django-environ` (or `python-decouple`) — do NOT hardcode them or invent placeholder values; just reference `env('DATABASE_URL')` etc. in `settings.py` and I'll fill in the actual `.env` values myself. Include a `.env.example` listing only the required variable names (no real values).

## Core Domain Model

1. **College Admin** registers clubs and assigns advisors/staff to them.
2. **Club Admin** (a student) creates events tied to their club.
3. **Approval chain** for each event, strictly in this order:
   - Club Advisor → (if unavailable) Event In-Charge
   - → Venue Coordinator
   - → HRD Cell
   - → Principal
   - All stages approve = event is officially approved. Any stage rejecting halts the chain (status = rejected, with reason).
4. **Doc Letter model:** Each event request is a single evolving `Document`/`EventRequest` model instance (not separate tables per approval stage) — fields get filled in progressively as it moves through stages, plus a separate append-only `ApprovalLog` model (FK to the doc, stage, actor, decision, timestamp, comments) tracking history.
5. **Venue tagging:** Venues should only display "interested/tagged" status for tags that have been **Club_Advisor-approved**. Tags are NOT created at event-creation time — a `Tag` record is only created once the Club Advisor approves the request. Until then, other clubs shouldn't see the venue as tagged/requested.
6. **Roles & permissions:** Model roles (Student/Club Admin, Club Advisor, Event In-Charge, Venue Coordinator, HRD Cell, Principal, College Admin) with Django's permission system or a custom `Role` field + DRF permission classes gating which endpoints/actions each role can hit, and restricting an approver's view to only requests currently at their stage.

# Frontend Changes + Backend Integration Requirements

> **HIGH-PRIORITY FRONTEND RULE: DO NOT REDESIGN THE UI.**
>
> The existing frontend design shown in the supplied screenshots is already approved. Preserve its **fonts, colors, typography, spacing, cards, buttons, icons, navigation, layout, animations, and visual style**. Do not replace it with a different UI or styling system. Make only functional changes required for authentication, authorization, API integration, and the minimum necessary signup/login/route-protection UI.

The existing React frontend is already implemented. **Do not redesign the frontend.** The screenshots I provided show the existing UI that must be preserved.

## 1. Replace the Current Debug Role Switching

The current frontend has a top navigation/debug system that lets anyone switch between:

- Club Admin
- Faculty Portal / Club Advisor
- Principal Portal
- College Admin
- Student Home
- Student Login

There are also UI controls such as "DEBUG", "Switch: Faculty", role simulators, and toggles such as:

- Venue Coordinator: ON/OFF
- Club Advisor: ON/OFF
- Event In-Charge: ON/OFF

These are currently mock/debug controls.

**Remove this mock role-switching behavior from the real application.**

After backend integration:

- The logged-in user's role must come from the authenticated backend user/JWT.
- Users must NOT be able to change their role from the frontend.
- Remove/hide the debug role switcher and role simulator from the production UI.
- Navigation items and pages must be rendered according to the authenticated user's role.
- Directly entering another role's URL must also be blocked by frontend route protection AND backend permissions.

**Do not change the UI design/style.** Preserve the existing layout, colors, typography, fonts, spacing, buttons, cards, navigation styling, icons, and overall visual appearance. Only make the minimum UI changes required for authentication, role-based navigation/routing, API integration, loading/error states, and removal of the debug role switcher.

---

## 2. Role-Based Signup

Create a proper signup flow.

The signup page should allow the user to select an appropriate account role and collect the fields required for that role.

Supported roles:

- STUDENT
- CLUB_ADMIN
- CLUB_ADVISOR
- EVENT_IN_CHARGE
- VENUE_COORDINATOR
- HRD_CELL
- PRINCIPAL
- COLLEGE_ADMIN

However, do not blindly trust the role sent by the frontend.

The backend must validate which roles are allowed to self-register.

Recommended college-project behavior:

- STUDENT can self-register.
- CLUB_ADMIN can be created/assigned from a student account by College Admin.
- Faculty/staff/administrative roles should be created or assigned by College Admin rather than allowing an arbitrary user to register as Principal, HRD Cell, etc.
- If the implementation keeps role selection on signup for demonstration purposes, still enforce role authorization on the backend and clearly separate normal signup from privileged-role creation.

For student signup, include:

- Student Registration ID
- Full name
- Email
- Password
- Confirm password
- Department
- Year/semester if useful

For staff/admin signup or creation, include appropriate:

- Employee/Staff ID
- Full name
- Email
- Password
- Department/designation where applicable

Use Django password hashing. Never store plaintext passwords.

The frontend should show validation errors returned by the API.

---

## 3. Role-Based Login

Replace the current login behavior shown in the screenshots.

The current Student Login screen only asks for:

- Student Registration ID
- Password

Change authentication so that login is handled by the backend.

The login form should support the identifier appropriate to the user account, for example:

- Student Registration ID/email for students
- Staff ID/email for faculty/staff
- Password

After successful login:

1. Backend authenticates the credentials.
2. Backend returns JWT access/refresh tokens.
3. Backend also returns the authenticated user's basic profile and role.
4. Frontend stores the tokens securely using the approach recommended by the backend implementation.
5. Frontend redirects the user to the dashboard belonging to their role.

Example:

- STUDENT → Student Home
- CLUB_ADMIN → Club Admin Portal
- CLUB_ADVISOR → Faculty/Club Advisor Portal
- EVENT_IN_CHARGE → Event In-Charge Portal
- VENUE_COORDINATOR → Venue Coordinator Portal
- HRD_CELL → HRD Cell Portal
- PRINCIPAL → Principal Portal
- COLLEGE_ADMIN → College Admin Portal

Do not use a hardcoded frontend role to decide access.

---

## 4. Authentication Architecture

Use JWT authentication with `djangorestframework-simplejwt` unless there is a strong reason to use another approach.

Required API behavior:

### Signup

`POST /api/auth/register/`

Request example:

```json
{
  "name": "Student Name",
  "email": "student@example.com",
  "password": "password",
  "password2": "password",
  "role": "STUDENT",
  "registration_id": "TCR24CS024",
  "department": "Computer Science"
}
```

Adjust fields to match the final User model.

### Login

`POST /api/auth/login/`

Return:

```json
{
  "access": "...",
  "refresh": "...",
  "user": {
    "id": 1,
    "name": "Student Name",
    "email": "student@example.com",
    "role": "STUDENT"
  }
}
```

### Refresh

`POST /api/auth/token/refresh/`

### Current User

`GET /api/auth/me/`

Return the authenticated user's profile and role.

### Logout

Implement logout/token invalidation if using a blacklist approach; otherwise clearly document the chosen JWT logout strategy.

---

## 5. Frontend API Integration

The React frontend currently uses mock/debug data. Replace the mock data and simulated actions with actual REST API calls.

Create a centralized API layer, for example:

```text
src/
  api/
    client.js
    auth.js
    clubs.js
    events.js
    venues.js
    approvals.js
    users.js
```

Use `fetch` or Axios consistently.

The API client should:

- Store the backend base URL in an environment variable.
- Automatically attach the JWT access token to protected requests.
- Handle `401 Unauthorized`.
- Attempt access-token refresh when appropriate.
- Redirect to login when the session is no longer valid.
- Parse and expose backend validation errors.
- Avoid duplicating API request logic throughout components.

Example frontend environment variable:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

Do not hardcode the production API URL into React components.

---

## 6. Protected Frontend Routes

Implement route guards based on the authenticated user's backend role.

Create reusable protection such as:

```text
ProtectedRoute
RoleProtectedRoute
AuthProvider / AuthContext
```

Example concept:

```text
/club-admin/*       → CLUB_ADMIN
/advisor/*          → CLUB_ADVISOR
/event-in-charge/*  → EVENT_IN_CHARGE
/venue/*             → VENUE_COORDINATOR
/hrd/*               → HRD_CELL
/principal/*         → PRINCIPAL
/college-admin/*     → COLLEGE_ADMIN
/student/*           → STUDENT
```

If a user attempts to open a route they are not authorized to access:

- Do not render the page.
- Redirect them to their own dashboard or a proper 403/Unauthorized page.

Important: frontend route protection is only for UX. **Backend DRF permission classes must remain the real security boundary.**

---

## 7. Role-Based Navigation

Change the current top navigation.

Instead of showing every portal to every user, show only the pages relevant to the authenticated user's role.

For example:

### Student

Show:

- Student Home
- My Clubs
- Events
- My Registrations
- Notifications/Profile

### Club Admin

Show:

- Club Dashboard
- Create Event
- My Events
- Club Members
- Event Status/Approvals

### Club Advisor

Show:

- Advisor Dashboard
- Event Proposals awaiting advisor action
- Advised Clubs
- Approval history

### Event In-Charge

Show:

- Event In-Charge Dashboard
- Requests currently awaiting Event-In-Charge approval

### Venue Coordinator

Show:

- Venue Dashboard
- Venue requests
- Venue availability
- Approved/tagged venue information

### HRD Cell

Show:

- HRD Dashboard
- Requests awaiting HRD approval

### Principal

Show:

- Principal Dashboard
- Requests awaiting Principal approval

### College Admin

Show:

- College Dashboard
- Club Management
- Venue Management
- Student Management
- Staff Management
- User/Role Management

The existing UI must be preserved exactly as much as technically possible. Do not introduce a new design system, new color palette, new fonts, new styling approach, or a different visual layout. Only connect the existing components to real backend data and add the minimum controls/screens required for authentication and authorization.

---

## 8. Connect Existing Screens to REST APIs

The screenshots show the following existing frontend concepts. Connect them to real backend data.

### Student Home / Campus Feed

The screenshot shows:

- Campus Feed
- Club posts/events
- Event cards
- Registration state
- Recent notifications

Replace mock event/feed data with API calls.

Possible endpoints:

```text
GET /api/events/
GET /api/events/{id}/
POST /api/events/{id}/register/
DELETE /api/events/{id}/register/
GET /api/notifications/
GET /api/feed/
```

The "Registered" state must come from the authenticated user's registration status, not a hardcoded value.

### Club Admin

Connect:

```text
GET /api/clubs/my/
GET /api/clubs/{id}/
GET /api/clubs/{id}/members/
POST /api/events/
GET /api/events/my/
GET /api/events/{id}/
```

When Club Admin creates an event, send the EventRequest data to Django.

### Club Advisor

The screenshot currently shows an "Event Proposals & Approvals" section with Pending requests and Approve/Reject buttons.

Connect this to:

```text
GET /api/approvals/pending/
POST /api/events/{id}/approve/
POST /api/events/{id}/reject/
```

Only requests currently waiting for the Club Advisor should be returned to a Club Advisor.

### Event In-Charge

Provide the same pattern, but only for requests currently at:

```text
EVENT_IN_CHARGE
```

### Venue Coordinator

Connect venue availability and approval actions to the backend.

### HRD Cell

Show only requests currently awaiting:

```text
HRD_CELL
```

### Principal

Show only requests currently awaiting:

```text
PRINCIPAL
```

### College Admin

Connect:

- Club Management
- Venue Management
- Student Management
- Staff/User Management

to real REST APIs.

---

## 9. Approval Workflow Must Be Backend-Driven

Do NOT implement the approval state machine only in React.

The backend must be the source of truth.

Required flow:

```text
Event Created
      ↓
CLUB_ADVISOR
      ↓
EVENT_IN_CHARGE (only when advisor is unavailable, if applicable)
      ↓
VENUE_COORDINATOR
      ↓
HRD_CELL
      ↓
PRINCIPAL
      ↓
APPROVED
```

If an approver rejects:

```text
Any approval stage
      ↓
REJECTED
```

The rejection reason must be stored.

The frontend should simply display the state returned by the backend.

Do not allow the frontend to manually set:

```text
status
current_stage
approved
rejected
```

---

## 9A. Automatic Approval Handoff

The approval workflow must automatically move the event request to the **next responsible approver immediately after the current approver approves it**.

For example:

```text
Club Admin creates Event Request
          ↓
Club Advisor
          ↓  Approves
Event In-Charge
          ↓  Approves
Venue Coordinator
          ↓  Approves
HRD Cell
          ↓  Approves
Principal
          ↓  Approves
APPROVED
```

The transition must happen on the **backend**, inside the approval API/state machine. The frontend must never manually select or advance the next approver.

### Required behavior

When the current approver clicks **Approve**:

1. Validate that the authenticated user has the correct role.
2. Validate that the event request is currently waiting at that user's approval stage.
3. Record the approval in `ApprovalLog`.
4. Update the `EventRequest`'s `current_stage` to the next stage.
5. Update the request status appropriately.
6. Make the request immediately visible in the next approver's pending queue.
7. If there is no next stage, mark the request as officially `APPROVED`.
8. Return the updated event request, including its new `status` and `current_stage`.

Example:

```text
Before:
status = PENDING
current_stage = CLUB_ADVISOR

Club Advisor approves

After:
status = PENDING
current_stage = VENUE_COORDINATOR
```

If Event In-Charge is required in the configured workflow:

```text
Club Advisor approves
        ↓
current_stage = EVENT_IN_CHARGE

Event In-Charge approves
        ↓
current_stage = VENUE_COORDINATOR
```

If the Event In-Charge stage is not required because the Event In-Charge is unavailable/not applicable, the backend should automatically skip that stage and move directly to:

```text
VENUE_COORDINATOR
```

Do not require the Club Advisor to manually forward the request.

### Rejection behavior

If the current approver clicks **Reject**:

```text
current_stage = CURRENT_STAGE
        ↓
Reject
        ↓
status = REJECTED
```

The workflow must stop immediately.

The rejection reason must be stored in the `ApprovalLog` and on the event request where appropriate.

### Transactional requirement

The approval operation should be performed atomically using Django's database transaction support so that the approval log and stage transition cannot become inconsistent.

For example:

```python
with transaction.atomic():
    # validate current stage
    # create ApprovalLog
    # advance EventRequest.current_stage
    # update status
```

Two users must not be able to approve the same stage concurrently and cause an invalid workflow transition.

### Frontend behavior

The frontend should simply call:

```text
POST /api/event-requests/{id}/approve/
```

After receiving the response, refresh/update the displayed request.

The frontend should then show the request under the **next approver's pending requests**, without requiring any manual "Forward", "Send to Next", or similar action.

The current approver should no longer see the request in their pending approval list after successful approval.

The next approver should see it in their pending list when they load/refresh their dashboard.

## 10. Approval API Design

Use clear REST endpoints.

Suggested endpoints:

```text
GET    /api/event-requests/
POST   /api/event-requests/
GET    /api/event-requests/{id}/
POST   /api/event-requests/{id}/approve/
POST   /api/event-requests/{id}/reject/
GET    /api/event-requests/{id}/approval-history/
```

Approval request:

```json
{
  "comments": "Approved for the proposed date."
}
```

Rejection request:

```json
{
  "reason": "Venue is unavailable on the requested date."
}
```

The backend must determine:

- Whether the authenticated user is allowed to approve.
- Whether the request is currently at that user's stage.
- Whether the approval is in the correct sequence.
- What the next stage is.
- Whether the request is now fully approved.
- Whether the request should be rejected.

Never accept `next_stage` directly from the frontend.

---

## 11. Venue Tagging Rule

Preserve the existing business rule:

A venue must NOT appear as tagged/requested to other clubs merely because an event was created.

A `Tag` should be created only after the Club Advisor approves the event request.

Therefore:

```text
EventRequest created
        ↓
No Tag created
        ↓
Club Advisor approves
        ↓
Tag created
        ↓
Other clubs can see the venue as interested/tagged
```

The frontend venue UI must use the backend's approved tag status.

Do not simulate tags locally.

---

## 12. API Error Handling

Implement consistent handling for:

- 400 Bad Request
- 401 Unauthorized
- 403 Forbidden
- 404 Not Found
- 409 Conflict where appropriate
- 500 Server Error

Display user-friendly messages in the existing UI.

Examples:

- Invalid credentials → "Invalid ID/email or password."
- Unauthorized role → "You are not authorized to perform this action."
- Invalid approval stage → "This request is no longer awaiting your approval."
- Venue conflict → show the backend-provided reason.

Do not expose Django stack traces or sensitive backend errors to users.

---

## 13. Loading and Empty States

Because the frontend will now depend on APIs, add proper:

- Loading states
- Empty states
- Error states
- Retry actions where appropriate

For example, the Club Advisor approval page should show:

- Loading while fetching proposals
- "No pending proposals" when the API returns an empty list
- An error message if the request fails

Do not replace these states with fake/mock data.

---

## 14. CORS and Local Development

Configure Django for local React development.

Example:

```text
Frontend: http://localhost:5173
Backend:  http://localhost:8000
```

Use `django-cors-headers`.

Put allowed frontend origins in environment configuration where practical.

Do not use `CORS_ALLOW_ALL_ORIGINS = True` in the final production configuration.

---

## 15. Database and Authentication Consistency

Use a custom Django User model from the beginning rather than relying on the default User model and trying to retrofit roles later.

The User model should contain or relate to:

- Name
- Email
- Password
- Role
- Student registration ID where applicable
- Staff/employee ID where applicable
- Department where applicable
- Active status
- Created/updated timestamps

Use proper database constraints so identifiers such as registration ID/email cannot accidentally create duplicate accounts.

Club Admin should remain conceptually a student who has been assigned the Club Admin role for a club.

Do not create unnecessary duplicate user tables.

---

## 16. Frontend Auth State

Create a single source of truth for authentication.

For example:

```text
AuthProvider
  ├── user
  ├── role
  ├── accessToken
  ├── login()
  ├── logout()
  ├── refreshToken()
  └── isAuthenticated
```

On application startup:

1. Check whether a valid session exists.
2. Restore the authenticated user.
3. Call `/api/auth/me/` when necessary.
4. Redirect based on the user's actual backend role.

On logout:

- Clear authentication state.
- Clear stored tokens according to the chosen token strategy.
- Redirect to login.

Avoid reading the user's role from arbitrary localStorage values as a security mechanism.

---

## 17. Security Requirements

Implement the following:

- Django password hashing.
- JWT authentication.
- DRF role-based permissions.
- Object-level authorization where needed.
- Backend validation of every privileged action.
- CSRF/security configuration appropriate to the selected token storage approach.
- No hardcoded secrets.
- No password/token logging.
- No trusting role values sent by the browser.
- Users can only access objects they are permitted to access.
- Approvers can only act on requests at their current stage.
- Club Admin can only manage events/clubs they are assigned to.
- Students can only access their own registration/profile data.
- College Admin has administrative management permissions.

---

## 18. Expected Final Project Structure

Keep the implementation simple and suitable for a college project.

Backend:

```text
backend/
  manage.py
  .env
  .env.example
  config/
    settings.py
    urls.py
  apps/
    users/
    clubs/
    events/
    venues/
    approvals/
    notifications/
```

The exact app split can differ if a simpler structure is more appropriate.

Frontend:

```text
frontend/
  src/
    api/
    components/
    pages/
    routes/
    context/
    hooks/
    utils/
```

Adapt the existing project structure rather than unnecessarily rewriting the frontend. **Do not rewrite or restyle existing components unless required for the requested functionality.**

---

## 19. Important Implementation Rule

**First inspect the existing frontend code and understand its current routes, components, mock data, role switcher, and API assumptions. Then integrate the backend into it.**

Do NOT:

- rebuild the UI from scratch,
- redesign the UI,
- change the existing design style,
- change fonts, colors, spacing, cards, buttons, icons, or overall layout unless absolutely required for functionality,
- replace the existing design unnecessarily,
- remove working pages,
- introduce an unrelated design system,
- create fake API responses,
- keep the debug role switcher as the real authorization mechanism.

The goal is to keep the exact existing React UI/style while changing its data/authentication behavior:

```text
Existing React UI / Design
       ↓
Real REST API
       ↓
Django REST Framework
       ↓
PostgreSQL / Neon
```

with:

```text
Authentication
      ↓
JWT
      ↓
Backend User + Role
      ↓
Role-based frontend routing/navigation
      ↓
DRF permission checks
      ↓
Authorized data/actions only
```

---

## 20. Deliverables

Generate the backend AND the required frontend integration changes.

I expect:

### Backend

- Django project setup
- PostgreSQL/Neon configuration
- `.env.example`
- Custom User model
- Roles
- Clubs
- EventRequest / Document
- ApprovalLog
- Venue
- Tag
- Event registration if needed by the existing UI
- Notifications if needed by the existing UI
- Serializers
- ViewSets/API views
- URL routing
- DRF permissions
- JWT authentication
- Approval state machine
- Migrations
- Admin configuration where useful
- API documentation/examples

### Frontend

- Role-based signup page
- Backend-based login
- Auth context/state
- JWT API client
- Token refresh handling
- Protected routes
- Role-based navigation
- Removal of debug role switching
- Real API calls replacing mock data
- Approval/rejection API integration
- Event creation API integration
- Venue API integration
- Club/student/admin API integration
- Loading/error/empty states
- Logout
- Unauthorized/403 handling

### Final explanation

After implementation, explain:

1. How the authentication flow works.
2. How roles are stored and enforced.
3. How the frontend knows the user's role.
4. How protected routes work.
5. How DRF permissions prevent unauthorized API access.
6. How the event approval state machine works.
7. How venue tags are created only after advisor approval.
8. Which environment variables need to be configured.
9. How to run PostgreSQL/Neon + Django + React locally.
10. A complete list of REST endpoints and example requests.

**Do not just provide snippets. Make the implementation coherent with the existing frontend project and clearly identify every frontend file that needs to be created or modified.**

## What I Need From You

- Django app structure (models, serializers, views/viewsets, urls) for: Clubs, Users/Roles, EventRequest (doc letter), ApprovalLog, Venue, Tag.
- Model definitions with fields and relationships (FKs, choices for status/stage).
- DRF viewsets/endpoints for: creating an event request, advancing it through each approval stage, listing venues with approved-tag visibility, rejecting with a reason.
- A clear state machine for `EventRequest.status`/`current_stage` and how each approval action transitions it.
- `settings.py` snippet showing Neon Postgres config via `django-environ` reading from `.env`, and a sample `.env.example`.
- Brief notes on auth (assume JWT via `djangorestframework-simplejwt` unless you recommend otherwise).

Keep it production-lean, not over-engineered — this is a college project, not enterprise SaaS.
