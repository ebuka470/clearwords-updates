# ClearWords Stage 2 backend integration

This folder contains additive backend modules intended to be copied into the existing `clearwords-backend` project after review. They are deliberately isolated here because the requested destination for this work is `clearwords-updates`; the live backend repository is not modified or deployed by this branch.

## Additive files
- `src/models/LearnerProfile.js`
- `src/models/AssessmentAttempt.js`
- `src/models/SkillEvidence.js`
- `src/routes/learner.js`
- `src/routes/assessments.js`

## Mount routes in the existing backend `src/index.js`
Import:
```js
import learnerRoutes from './routes/learner.js';
import assessmentRoutes from './routes/assessments.js';
```
Mount after the existing API middleware:
```js
app.use('/api/learner', learnerRoutes);
app.use('/api/assessments', assessmentRoutes);
```

## Assessment question bank
Create `data/assessment/<language>.json` for each supported language. Only questions with `reviewStatus: "verified"` are eligible for the initial assessment. Each item must have a stable ID, skill, difficulty, type, prompt, options, correctAnswerId, and review metadata. The API strips answer keys before returning questions.

## Continuous evidence
Verified learning activities may post to `POST /api/learner/evidence`. Evidence is append-only. Provisional content is retained for traceability but does not update official skill estimates. Do not send raw voice recordings or transcript data to this endpoint.

## Important deployment note
The import paths in this staging folder assume it will be copied under the backend project's `src` directory. After copying, check the route imports, run the backend test suite, and deploy separately. Do not deploy the v2 frontend against production until the routes and reviewed question banks are available.
