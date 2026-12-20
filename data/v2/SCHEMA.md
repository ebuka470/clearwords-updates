# Curriculum JSON v2 fields

The migration script writes non-destructive v2 copies to `data/v2/`; original curriculum files are not overwritten.

## Root
- `schemaVersion`: 2
- `curriculumMeta`: language, version, migrationVersion, generatedAt, reviewPolicy

## Level
- `id` and `levelId`: stable identifiers
- `difficulty`: 1–5
- `skillTags`: learning skills addressed by the level

## Content item (vocabulary, dialogue, grammar, exercise)
- `id`: stable ID; existing audioId is reused where available
- `contentType`: vocabulary, dialogue, grammar, exercise
- `skillTags`: one or more of listening, vocabulary, sentence_construction, speaking, reading, writing
- `difficulty`: 1–5
- `reviewStatus`: verified only when explicitly verified by a reviewer; otherwise needs_review
- `acceptedResponses`: list for future valid response variants; initially empty

This migration does not certify linguistic correctness, invent audio, or promote legacy content to verified status. Existing wording, translations, and audio IDs are preserved.
