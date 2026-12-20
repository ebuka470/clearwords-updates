# ClearWords Stage 2 backend package

This is the additive backend implementation staged inside `clearwords-updates`. It is not deployed and does not modify `clearwords-backend`.

## Package layout

- `src/models/LearnerProfile.js`
- `src/models/AssessmentAttempt.js`
- `src/models/SkillEvidence.js`
- `src/routes/learner.js`
- `src/routes/assessments.js`
- `data/assessment/<language>.json` for all six supported languages

The assessment route resolves its bank directory relative to itself as `backend-stage2/data/assessment`.

## Existing backend dependencies

The target backend must already provide:
- Express
- Mongoose connected to the existing MongoDB database
- ES module support
- `src/middleware/auth.js` exporting `authenticateUser`
- `src/middleware/profile.js` exporting `resolveProfile`

The route modules use `req.userId` and `req.profileId` populated by those middleware functions. Confirm these exact exports and request properties against the target backend before deployment.

## Mount routes

In the existing backend entry point, add:

```js
import learnerRoutes from './routes/learner.js';
import assessmentRoutes from './routes/assessments.js';

app.use('/api/learner', learnerRoutes);
app.use('/api/assessments', assessmentRoutes);
```

Copy the five files from `backend-stage2/src/` into the matching `src/models/` and `src/routes/` directories of the target backend. Copy `backend-stage2/data/assessment/` to `data/assessment/` at the target backend root.

## Assessment banks

Only entries with `reviewStatus: "verified"` are eligible. Each item requires a stable ID, skill, difficulty, type, prompt, options, correctAnswerId and review metadata. Correct answers are stripped from API responses and checked on the server.

All six bank files are intentionally empty until questions have been reviewed by competent speakers. Consequently, the assessment API returns `no_reviewed_items` until verified items are added. The UI must offer Explore rather than fabricate an assessment score.

## Evidence trust boundary

The initial assessment answer endpoint verifies responses against the server-side reviewed question bank and can create verified evidence.

The general lesson evidence endpoint currently records evidence as provisional only. It deliberately ignores any client-provided verification flag because a browser client cannot be trusted to certify its own content or scores. Before lesson activities can update official estimates, add server-side activity/question answer verification and only then promote evidence to verified.

Do not send raw voice recordings or transcript data to these endpoints.

## Pre-deployment checklist

1. Confirm the auth/profile middleware exports and request identity fields.
2. Confirm the backend's Node version and ES module configuration.
3. Copy the additive files and assessment directory.
4. Mount both routes.
5. Run the existing backend tests and add route tests for authentication, profile isolation, answer-key stripping, skipped answers, duplicate answers, adaptive difficulty, and empty banks.
6. Confirm MongoDB indexes and profile schema behavior in a staging database.
7. Add reviewed assessment items and test each language with native speakers.
8. Deploy the backend separately, then configure the v2 frontend API base URL for the intended environment.

No production backend deployment is performed from this repository.
