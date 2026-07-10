# TODO (Public Landing Page Premium AI SaaS Redesign)

## Phase 1 — Global design system
- [x] Update `frontend/src/public-website/components/youvaTokens.js` to match required color tokens exactly.
- [x] Update `PrimaryButton.jsx` and `OutlineButton.jsx` to match button specs (gradient, hover glow, scale 1.04, radius XL, 300ms transitions).
- [x] Update `SectionShell.jsx` (and exported `Panel`) to match card/glass specs, including alternating section tones support (without breaking current usage).
- [ ] Verify no hardcoded dashboard/admin/trainer styles are modified.


## Phase 2 — Home redesign
- [ ] Refactor `frontend/src/public-website/pages/Home.jsx` to use new glass/gradient backgrounds, premium hero, and animate layers via existing components.
- [ ] Ensure no dashboard preview/preview visuals remain.
- [ ] Replace non-token inline colors with design tokens.

## Phase 3 — Remaining public pages
- [ ] Update `Programs.jsx`, `Workshops.jsx`, `About.jsx`, `Contact.jsx` to use design tokens.
- [ ] Update `FAQ`, `CtaBar`, `PageHeading`, `ProgramCards`, `FeatureCards`, `WorkshopCards`, `WhyCards`, `LogoCarousel`, `SuccessStories`, and footer/social icons if they contain hardcoded colors.
- [ ] Ensure responsive behavior on desktop/tablet/mobile.

## Commit planning
- [ ] Commit after Phase 1.
- [ ] Commit after Phase 2.
- [ ] Commit after Phase 3.

