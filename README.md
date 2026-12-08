# Bwari LEA — School Infrastructure & Fault Reporting System (Frontend)

React.js single-page frontend for the system described in Chapter 3 of the
project methodology (Design Science Research: Measurement -> Artifact
Construction -> Evaluation). This is the presentation tier of the three-tier
architecture in Figure 3.2 -- it is built to talk to a Django REST Framework +
PostgreSQL backend over JWT, but ships with a realistic in-memory mock API so
it runs and can be demoed/UAT-tested with no backend at all.

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build to /dist
```

## Demo accounts (mock mode)

Any password of 4+ characters works. Try:

| Role | Email |
|---|---|
| School Administrator (Headteacher) | a.suleiman@bwarilea.edu.ng |
| Bwari LEA Works Officer | m.danladi@bwarilea.gov.ng |
| System Administrator | i.yakubu@bwarilea.gov.ng |

## Connecting to the real Django REST Framework backend

1. Set `VITE_API_BASE_URL` in a `.env` file to the deployed API root, e.g.
   `VITE_API_BASE_URL=https://api.bwarilea.gov.ng/api/v1`.
2. In `src/api/client.js`, set `USE_MOCK = false`.
3. Every function in `src/api/faultsApi.js` already calls the endpoint shape
   described in the methodology (`/auth/token/`, `/faults/`, `/faults/:id/status/`,
   `/schools/`, `/users/`, `/analytics/summary/`) -- no other frontend code
   needs to change.

## What's implemented, mapped to the UML use cases (Section 3.5)

- **UC-01 Authenticate via JWT** -- `src/context/AuthContext.jsx`, `pages/auth/Login.jsx`
- **UC-02 Submit Fault Report (with photo)** -- `pages/school/ReportFault.jsx`, a
  5-step wizard (category, severity, location/description, photo, review)
  matching the use case's main success scenario, including the 5MB photo
  size check and generated `BWR-2026-XXXX` ticket ID.
- **UC-03 View School Incident History & Tracking** -- `pages/school/TicketHistory.jsx`
- **UC-04 View Area Council Incident Dashboard** -- `pages/lea/Dashboard.jsx`
- **UC-05 Filter Incidents by District & Urgency** -- `pages/lea/TriageConsole.jsx`
- **UC-06 Update Ticket Status & Log Action Notes** -- status-transition panel
  inside `pages/shared/TicketDetail.jsx`, enforcing the lifecycle in Figure 3.7
  (Reported -> Under Review -> Inspected -> Work in Progress -> Resolved, or
  Rejected/Duplicate)
- **UC-07 Generate Visual Infrastructure Analytics** -- `pages/lea/Analytics.jsx`
  (category/district breakdowns, lifecycle distribution, average resolution time)
- **UC-08 Manage School Profiles & User Roles** -- `pages/admin/ManageSchools.jsx`,
  `pages/admin/ManageUsers.jsx`

Role-based route guarding (`components/ProtectedRoute.jsx`) mirrors the
`IsSchoolAdmin` / `IsLEAOfficer` / `IsSuperAdmin` permission classes described
for the Django backend.

## Stack

React 19, Vite, React Router, Tailwind CSS, Axios, Recharts, lucide-react --
matching the "React.js (SPA, Axios, Tailwind CSS, Lucide Icons)" presentation
tier specified in Figure 3.2.

## Not included (frontend scope only)

Financial/procurement modules, IoT sensors, and the Django backend itself are
out of scope per the study's delimitations (Section 1.8) and are not part of
this deliverable.
