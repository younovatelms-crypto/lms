# TODO — YouVA OS Public Landing Website

## Auth & Integration
- [x] Inspect existing auth implementation:
  - [x] `frontend/src/features/auth/authSlice.js`
  - [x] `frontend/src/pages/LoginPage.jsx`
  - [x] `frontend/src/pages/RegisterPage.jsx`
  - [x] Backend `backend/src/routes/authRoutes.js` (registration/login endpoints)
- [ ] Inspect existing backend/listing APIs for:
  - [ ] Programs (YIEP, YBLP)
  - [ ] Workshops (free/paid, upcoming/completed)
  - [ ] Workshop details
  - [ ] Workshop registration submit + success payload

## Public Website Module
- [ ] Create folder structure under `frontend/src/public-website/pages/*`
- [ ] Add public pages:
  - [ ] Home `/`
  - [ ] AI Programs `/programs`
  - [ ] AI Workshops `/workshops`
  - [ ] Workshop Details `/workshops/:id`
  - [ ] Workshop Registration `/workshop/register`
  - [ ] About `/about`
  - [ ] Contact `/contact`
  - [ ] Signup UI `/signup` (trainee-only; reuses existing `register` thunk)

## Routing Wiring
- [ ] Update `frontend/src/App.jsx` to mount `PublicLayout` and connect routes for all public pages.

## UI/UX
- [ ] Implement premium styling (glassmorphism, gradients, cards) and animations (framer-motion where available)
- [ ] Build reusable components for cards, sections, FAQ accordion, counters, timeline
- [ ] Ensure navbar + Get Started modal navigate correctly

## Testing
- [ ] `npm run build` (frontend)
- [ ] Smoke test key flows:
  - [ ] Public navigation
  - [ ] Login redirect by role
  - [ ] Public signup (trainee)
  - [ ] Workshop registration submission
  - [ ] Workshop registration success page

