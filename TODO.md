# TODO - Maximum Seats validation (Workshop only)

## Plan
1. Frontend: Update Workshop Create/Edit form to validate `maxSeats` with strict rules, show message, and block submit.
   - File: `frontend/src/pages/admin/workshops/WorkshopManagement.jsx` (WorkshopForm)
2. Backend: Add server-side validation for `maxSeats` in Workshop create/update APIs.
   - File: `backend/src/routes/workshopRoutes.js`
   - APIs: `POST /api/workshops`, `PUT /api/workshops/:id`
3. Database: Strengthen/ensure Mongoose validation for `maxSeats` to reject invalid values and prevent storage.
   - File: `backend/src/models/Workshop.js`
4. Tests: Add simple validation test script (or manual checklist) and run quick node checks.
5. Output: Provide modified files, affected APIs, validation logic summary, MongoDB validation summary, test results, and branch/commit info.

