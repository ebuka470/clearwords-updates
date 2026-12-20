# ClearWords Stage 2 preview

Stage 2 is integrated into the existing ClearWords learner experience rather than using a separate web-app shell.

## Preview

Open `/learn.html` (the repository root redirects there). The standalone `/v2/index.html` route also redirects to the native Learn page.

## UI approach

The Stage 2 Learn screen reuses the existing ClearWords design tokens, mobile layout, sticky header, bottom navigation, cards, chips, lesson flow, audio interactions and theme support. Learners can select a focus per language, receive a curriculum-tag-based lesson suggestion, and explore lessons in any order.

The focus suggestion is a lightweight preference-based recommendation. It is not an assessment score. The 3–5 minute diagnostic remains unavailable until question banks are reviewed by competent speakers.

## Backend

The separate Stage 2 API source is in `backend-stage2/` on the backend staging branch. It requires a separate staging database and the existing ClearWords JWT signing secret to be configured directly in Render. Production backend and data are not changed.

## Local run

Serve the repository root using a static HTTP server, then open `/learn.html`. The existing shared scripts and relative curriculum/audio paths require the repository structure to remain intact.
