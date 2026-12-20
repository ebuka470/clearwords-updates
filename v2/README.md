# ClearWords V2 preview

This is a parallel learner-experience preview. It does not replace the existing ClearWords app.

## Open locally
Serve the repository root with any static HTTP server, then open:

- `/v2/index.html` — learner home, language selection, assessment entry, Explore and profile
- `/v2/lesson.html?language=yoruba` — curriculum lesson flow

The pages use relative paths to `/data/v2/`, so keep the repository directory structure intact. Opening the HTML directly as a `file://` URL may block curriculum fetches; use a local server instead.

## What works in this preview
- Four language curriculum previews: Yoruba, Igbo, Hausa and Nigerian Pidgin.
- Separate language selection and per-device learning goal.
- Learner home, Explore topics, profile goal controls and mobile navigation.
- Curriculum levels with vocabulary, dialogue, grammar/context cards and mapped audio playback where an audio ID exists.
- A short vocabulary recall activity after a lesson.
- Account-backed profile, recommendation and assessment calls when a valid existing ClearWords JWT is present in local storage.

## Deliberate limits
- Urhobo and Itsekiri are listed as future languages but are not enabled in this preview because reviewed curriculum files are not present here.
- The assessment banks are empty until language questions have been reviewed. The assessment flow must therefore show an honest no-reviewed-items state rather than inventing a score.
- Existing curriculum items are marked `needs_review`. Practice feedback is not an official proficiency score and must not be treated as verified evidence.
- The backend modules in `backend-stage2/` are staged separately. They have not been installed into or deployed to the production backend.
- No production routes, PWA entry points, service worker or main ClearWords repository files are changed by this preview branch.

## Hosting
This branch is not itself a live deployment. A branch URL on GitHub shows source code, not a running app. A live preview requires a configured preview deployment for this repository/branch.
