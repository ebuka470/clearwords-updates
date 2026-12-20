# ClearWords Stage 2 API preview

This is a separate, minimal API service for the Stage 2 learner-profile and assessment routes. It does not modify or deploy the production backend.

## Render configuration

- Repository: `ebuka470/clearwords-updates`
- Branch: `backend/stage-2-personalised-learning`
- Root directory: `backend-stage2`
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/health`

## Required environment variables

Set these in the Render Dashboard without sharing their values in chat:

- `MONGODB_URI`: a **separate staging database** URI (for example, a dedicated `clearwords_stage2` database). Do not point this preview at the production database.
- `JWT_SECRET`: the same signing secret used by ClearWords login, entered directly in Render so existing ClearWords session tokens can be verified.
- `CORS_ORIGIN`: optional comma-separated extra origins. The canonical preview domain is already allowed.

The service verifies the ClearWords JWT signature and subject but does not query or update the production User collection. Stage 2 learner data is stored in the separate database. Family-profile headers are rejected in this preview until ownership validation is available.

## Current content limitation

Assessment banks intentionally contain no reviewed questions yet. The API can persist learner profiles and goals, but assessment start will return `reason: no_reviewed_items` until competent speakers review and verify the question bank.
