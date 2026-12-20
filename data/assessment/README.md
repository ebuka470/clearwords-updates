# Assessment item banks

The Stage 2 assessment API reads one file per language: `yoruba.json`, `igbo.json`, `hausa.json`, `pidgin.json`, `urhobo.json`, and `itsekiri.json`.

Only entries with `reviewStatus: "verified"` are delivered to learners or used to update official skill estimates. Keep all other draft questions out of the active bank. Every item must be reviewed by a competent speaker of the target language and, where relevant, by a second reviewer.

Required fields:
- `id`: permanent unique ID
- `skill`: listening, vocabulary, sentence_construction, reading, or writing
- `difficulty`: integer 1–5
- `type`: currently multiple_choice
- `prompt` and optional `instruction`
- `options`: array of { id, label }
- `correctAnswerId`
- `reviewStatus`: needs_review or verified
- `reviewerId`, `reviewedAt`, `variant`, `sourceContentId`

Do not put speaking questions in this multiple-choice bank. Speaking remains unassessed until a separate reliable rubric and review process exists. Audio listening questions may include an `audioId` that maps to an existing, verified recording.
