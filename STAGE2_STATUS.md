# ClearWords Stage 2 — implementation status

## Current learner experience

Stage 2 is being integrated into the existing ClearWords app shell, not shipped as a separate application.

- The preview entry point routes to `learn.html`.
- The Learn screen retains the existing ClearWords header, language selector, theme tokens, card styles, lesson flow, audio interactions, bottom navigation and mobile safe-area behavior.
- A learner-selected focus (family conversations, everyday situations, speaking confidence, understanding more) is saved per language on the device.
- The focus selector recommends an uncompleted lesson by matching the learner's focus to the curriculum's existing topic, subtopic, tags and learning objectives.
- Lessons are explorable in any order; the previous locked-level gate has been removed from the Learn screen.
- Practice, Community and Profile remain on the existing native ClearWords pages and navigation.

## Assessment and personalisation

- The planned initial assessment remains 3–5 minutes, followed by continuous evidence from ordinary learning.
- Adaptive assessment API modules are staged under `backend-stage2/`.
- Assessment banks remain empty until questions are reviewed by competent speakers. No proficiency score is invented.
- The current Learn-screen focus recommendation is a transparent curriculum-tag match, not an assessment result or skill score.

## Curriculum and JSON

- Four current source curriculum files (Yoruba, Igbo, Hausa and Nigerian Pidgin) are available in the repository.
- Enriched copies exist under `data/v2/`.
- Stable content IDs, skill tags, difficulty, content type, review status and accepted response fields were added without changing original language text or audio IDs.
- Urhobo and Itsekiri assessment placeholders exist; no missing curriculum was invented.

## Backend staging

- Stage 2 models and route modules are staged under `backend-stage2/`.
- A separate Render preview service was created. It still requires a dedicated staging database and JWT secret before authenticated API testing.
- Production `clearwords-backend`, its database and production deployment have not been modified.

## Validation and preview

- GitHub Actions validation for the latest UI commit completed successfully.
- Vercel preview deployment is READY.
- Canonical preview: `https://clearwords-versions.vercel.app`.
- The preview is isolated from production. A READY deployment and static validation do not replace a real signed-in device test.
- The standalone `v2/index.html` entry now redirects to the native Learn experience; it is not the active app shell.

## Remaining work

1. Test the redesigned Learn screen on a signed-in mobile session.
2. Complete staging backend environment configuration and test API behavior separately.
3. Populate and linguistically review assessment items before enabling the diagnostic.
4. Add skill-level adaptive routing only after verified assessment evidence exists.
