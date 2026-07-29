# Workshop Module Stabilization - TODO

## Phase 1: End-to-End Workflow Fix (Highest Priority)

### Step 1: Fix Workshop Session Visibility for Trainees
- [ ] **1.1**: Verify `GET /api/trainee/workshop-sessions` correctly returns sessions for the trainee's batches
  - File: `backend/src/routes/traineeRoutes.js` (lines ~130-168)
  - The route exists. Check: Does `WorkshopBatch.find({ students: userId })` correctly match? Verify the `students` array is populated at approval time.
- [ ] **1.2**: Verify Session `canJoin()` method works correctly for workshop sessions
  - File: `backend/src/models/Session.js` (line ~80)
  - `canJoin()` checks `status`, `joinableFrom`, `endsAt`. Ensure `joinBeforeMinutes` is set to 15 (workshop sessions) vs 10 (default)
- [ ] **1.3**: Fix trainee dashboard - ensure workshop data loads from correct API endpoints
  - File: `frontend/src/pages/trainee/Dashboard.jsx`
  - Already dispatches `fetchMyWorkshopBatches`, `fetchMyWorkshopSessions`, etc.
- [ ] **1.4**: Fix trainee sessions page - ensure real-time join button enable/disable
  - File: `frontend/src/pages/trainee/Sessions.jsx`
  - `useCountdown` hook already exists. `canJoin` and `secondsUntilStart` are already attached from backend.
  - Verify the `fetchMyWorkshopSessions` is called every 30s for auto-refresh

### Step 2: Fix Registration Approval → Batch → Session Flow
- [ ] **2.1**: Verify approving a registration creates User account and adds to batch `students[]`
  - File: `backend/src/routes/workshopRoutes.js` (lines ~80-170, PUT `/admin/registrations/:id`)
  - When `registrationStatus === 'Approved'`, check: auto-creates User, adds `userId` to batch `students`
- [ ] **2.2**: Verify trainer assignment to batch works
  - File: `backend/src/routes/workshopRoutes.js` (PATCH `/batches/:batchId/assign-trainer`)
- [ ] **2.3**: Verify scheduling a workshop session creates it linked to workshop batch
  - File: `backend/src/routes/workshopSessionRoutes.js` (POST `/`)
  - Check: creates Session with `sessionType: 'WORKSHOP'` and `workshopBatchId`

### Step 3: Fix Trainer Visibility
- [ ] **3.1**: Verify trainer dashboard shows workshop sessions
  - File: `backend/src/routes/trainerRoutes.js` (GET `/dashboard`)
  - Already fetches `workshopSessions`, `workshopLiveSessions`, `myWorkshopBatches`
- [ ] **3.2**: Verify trainer sessions page shows only their assigned workshop sessions
  - File: `frontend/src/pages/trainer/Dashboard.jsx` — OverviewTab already renders workshop batches

### Step 4: Backend Validation & Data Integrity
- [ ] **4.1**: Add API validation middleware/routes for:
  - Workshop exists
  - Batch exists  
  - Trainer exists
  - Student exists
  - Approved Registration exists
  - Session belongs to Batch
  - Session belongs to Workshop
- [ ] **4.2**: Ensure no orphan records in:
  - Workshop → Registration → Approved User → Workshop Batch → Students[] → Workshop Session → Attendance → Certificates

### Step 5: Fix Join Flow
- [ ] **5.1**: Verify `POST /api/workshop-sessions/:id/join` enforces join window
  - File: `backend/src/routes/workshopSessionRoutes.js` (POST `/:id/join`)
  - Uses `session.canJoin()` — good
- [ ] **5.2**: Verify trainee join endpoint records attendance
  - File: `backend/src/routes/traineeRoutes.js` (POST `/workshop-sessions/:id/join`)
  - Already upserts `WorkshopAttendance` with `studentId`, `sessionId`, `workshopBatchId`
- [ ] **5.3**: Verify leave endpoint calculates duration and updates certificate eligibility
  - File: `backend/src/routes/traineeRoutes.js` (POST `/workshop-sessions/:id/leave`)

## Phase 2: API Isolation Verification
- [ ] **6.1**: Confirm no LMS Session mixing in workshop session queries
  - Check `traineeRoutes.js` workshop-sessions uses `sessionType: 'WORKSHOP'` filter
- [ ] **6.2**: Confirm trainer routes keep LMS and Workshop separate
  - File: `backend/src/routes/trainerRoutes.js` — has `LMS_FILTER` constant
- [ ] **6.3**: Confirm admin routes use correct models
  - Workshop management uses `Workshop` model, sessions use `workshopBatchId`

## Phase 3: Admin UI Enhancements

### Step 7: Workshop Management Page
- [ ] **7.1**: Add Select All / Deselect All
- [ ] **7.2**: Add Delete Selected (with confirmation)
- [ ] **7.3**: Add Publish Selected
- [ ] **7.4**: Add Archive Selected
- [ ] **7.5**: Add Duplicate Workshop
- [ ] **7.6**: Ensure Save button is obvious (already exists in WorkshopManagement.jsx)
- [ ] **7.7**: Add Search, Filters, Pagination (already partially exists)

### Step 8: Workshop Registrations Page
- [ ] **8.1**: Verify existing bulk operations (Select All, Delete Selected, Approve Selected, Reject Selected, Export Selected, Selected Count)
  - File: `frontend/src/pages/admin/workshops/WorkshopRegistrations.jsx`
  - Already has: Select All, bulk approve, bulk reject, bulk delete, export, selected count

### Step 9: Workshop Batches Page
- [ ] **9.1**: Add Select All / Deselect All
- [ ] **9.2**: Add Delete Selected (with confirmation)
- [ ] **9.3**: Add Assign Trainer (already exists)
- [ ] **9.4**: Add Remove Trainer (already exists)
- [ ] **9.5**: Add Search, Filters, Pagination (already exists)
- [ ] **9.6**: Add View Students
- [ ] **9.7**: Add Capacity Indicator (already exists)
- [ ] **9.8**: Student Count (already exists)

### Step 10: Live Sessions Page
- [ ] **10.1**: Add Select All / Deselect All
- [ ] **10.2**: Add Delete Selected (with confirmation)
- [ ] **10.3**: Add Cancel Selected
- [ ] **10.4**: Add Reschedule Selected
- [ ] **10.5**: Add Duplicate Session
- [ ] **10.6**: Add Session Status indicators (already exists)
- [ ] **10.7**: Add Attendance Count (already exists)
- [ ] **10.8**: Add Search, Filters, Pagination

### Step 11: Attendance Page (Connect to Real Data)
- [ ] **11.1**: Replace mock data with real API calls
  - File: `frontend/src/pages/admin/workshops/WorkshopAttendance.jsx`
- [ ] **11.2**: Add Mark All Present / Mark All Absent
- [ ] **11.3**: Add Export Attendance (CSV/Excel/PDF)
- [ ] **11.4**: Show Join Time, Leave Time, Duration, Attendance %

### Step 12: Certificates Page (Connect to Real Data)
- [ ] **12.1**: Replace mock data with real API calls
  - File: `frontend/src/pages/admin/workshops/WorkshopCertificates.jsx`
- [ ] **12.2**: Add Bulk Generate
- [ ] **12.3**: Add Bulk Download
- [ ] **12.4**: Add Bulk Email
- [ ] **12.5**: Add Preview, Delete, Search, Filters

### Step 13: Reports Page (Connect to Real Data)
- [ ] **13.1**: Replace mock data with real API calls
  - File: `frontend/src/pages/admin/workshops/WorkshopReports.jsx`
- [ ] **13.2**: Add Export CSV
- [ ] **13.3**: Add Export Excel
- [ ] **13.4**: Add Export PDF

### Step 14: Admin UX Improvements (All Pages)
- [ ] **14.1**: Add Refresh button (most pages have it)
- [ ] **14.2**: Add Search (most pages have it)
- [ ] **14.3**: Add Filter (most pages have it)
- [ ] **14.4**: Add Pagination (most pages have it)
- [ ] **14.5**: Add Select All (where missing)
- [ ] **14.6**: Add Bulk Delete (where missing)
- [ ] **14.7**: Add Confirmation dialogs (where missing)
- [ ] **14.8**: Add Loading spinner (where missing)
- [ ] **14.9**: Add Success/Error toasts (where missing)

## Final Validation
- [ ] **15.1**: Test Complete Workflow
  1. Create Workshop → Publish
  2. Student registers
  3. Admin approves → User account created
  4. Workshop Batch exists, Student in batch
  5. Trainer assigned
  6. Live Session scheduled
  7. Trainee Dashboard shows workshop
  8. Trainee Sessions page shows session
  9. Join button disabled before start
  10. Join button enabled at start time
  11. Trainer can join at scheduled time
  12. Attendance recorded
  13. Session completed
  14. Certificate eligible
- [ ] **15.2**: Verify no LMS module changes
- [ ] **15.3**: Verify LMS and Workshop completely isolated
- [ ] **15.4**: Verify responsive UI

