# ClearWords Stage 2 — implementation status

## Included on this branch

### Learner experience
- Separate v2 app shell at `v2/index.html`; the existing experience is not replaced.
- Learner-first home, language selection, assessment entry, skill summary, Explore topics, goal settings, and mobile navigation.
- Guided curriculum experience at `v2/lesson.html` with vocabulary, dialogue, grammar/context cards, mapped audio playback where available, and a short recall activity.
- Existing ClearWords sign-in/onboarding remains the account entry point.
- Language picker clearly enables only the four languages with curriculum files in this preview; Urhobo and Itsekiri are shown as not yet available.
- Explore navigation is wired to the Explore screen; goal changes persist locally and sync when the learner is authenticated.

### Assessment and personalisation
- Three-to-five-minute assessment entry flow with familiarity self-report.
- Adaptive assessment API implementation in `backend-stage2/src/routes/assessments.js`: two consecutive correct answers increase difficulty; two consecutive incorrect answers reduce it; skipped answers do not count as failures.
- Separate estimates for listening, vocabulary, sentence construction, reading and writing. Speaking is not automatically scored.
- Append-only skill evidence and gradual profile updates.
- Recommendation endpoint selects the weakest sufficiently evidenced skill; insufficient evidence returns a gather-evidence recommendation.

### Curriculum and JSON
- Current four-language source curriculum files were synced from the current `clearwords` main repository into this staging branch.
- Enriched v2 copies exist for Yoruba, Igbo, Hausa and Nigerian Pidgin under `data/v2/`.
- Stable content IDs, skill tags, difficulty, content type, review status and accepted response fields were added without changing the original language text or audio IDs.
- Urhobo and Itsekiri assessment-bank placeholders exist, but no curriculum was invented where source content was absent.

### Backend staging
- New Mongoose models and route modules are in `backend-stage2/`.
- Integration instructions are in `backend-stage2/INTEGRATION.md`.
- The production `clearwords-backend` repository and Render deployment have not been modified.

## Validation
The GitHub Actions workflow `Validate ClearWords Stage 2` checks JavaScript syntax and curriculum/assessment metadata. The latest run for this branch completed successfully.

## Not ready to enable in production
1. Assessment banks are intentionally empty until questions are reviewed by competent speakers. The app will not score unverified language content.
2. Backend modules still need to be copied into and mounted in `clearwords-backend`, then tested against its actual database and deployed.
3. The v2 app is a parallel preview, not the default PWA start page. Existing production navigation and service-worker behavior are unchanged.
4. No automated pronunciation or speaking score is claimed.
5. Content review is still required before v2 curriculum entries can be marked `verified`.

## Preview
- Entry page: `v2/index.html`
- Lesson page: `v2/lesson.html?language=yoruba`
- Local run and scope notes: `v2/README.md`

This branch is **not yet a live deployment**. Opening a GitHub source link does not run the app. A configured preview deployment for this branch is still required. The v2 experience expects the existing ClearWords JWT in local storage for account-backed features.
