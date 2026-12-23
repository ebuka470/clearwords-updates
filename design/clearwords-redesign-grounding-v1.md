# ClearWords Redesign — Design Grounding v1

**Scope:** Stages 1–4 only: current-product audit, experience architecture, visual system, and screen-by-screen design specification.  
**Chosen direction:** Hybrid redesign (retain the strongest parts of the current app, redesign the experience where the new product strategy requires it).  
**Reference approach:** Current ClearWords app first, supplemented by selected external product and platform design references.  
**Implementation status:** Design specification only. No production code, API contracts, backend data, curriculum, or authentication behaviour is changed by this document.

---

## Product premise

ClearWords helps young people and young adults build the ability to understand and speak Nigerian languages that matter in their families and everyday lives.

The product is organised around **belonging through ability**. The learner is the primary user. Parents or family members may pay for younger learners, but the learner's interface should not feel like a parent dashboard or a school assignment.

The product must support both:
- learners with almost no prior exposure;
- learners who understand some of a language but struggle to respond, construct sentences, or follow natural conversation.

Personalisation is based on separate skill evidence, goals, confidence in the evidence, and available reviewed content. It must not force everyone through a single linear beginner path.

## Stage 1 — Existing app audit

### What exists today

The current main app is a mobile-first Progressive Web App with a shared runtime and separate HTML screens. The inspected source includes:
- `onboarding.html`
- `learn.html`
- `practice.html`
- `community.html`
- `profile.html`
- `shared.js`
- `manifest.json`

The `clearwords-updates` repository currently contains a source snapshot of the app, rather than a separate established design system or Figma project. This design document is being kept separate from production implementation.

### Existing strengths to preserve

1. **Mobile-first shell:** narrow content width, safe-area handling, sticky headers, and a persistent bottom navigation.
2. **Familiar navigation:** Learn, Practice, Community, and Profile are already established in the app.
3. **Shared runtime:** common authentication, language state, theme, profile state, API wrappers, and navigation are centralised in `shared.js`.
4. **Visual restraint:** warm neutral backgrounds, clear typography, restrained borders, rounded surfaces, and simple iconography.
5. **Light and dark themes:** the app already has a theme foundation and reduced-motion handling.
6. **Useful lesson building blocks:** vocabulary audio, dialogues, cultural context, grammar patterns, and practice exercises already exist.
7. **Practice content model:** Scenes, Moments, and flashcards provide a foundation for real-world practice.
8. **Multi-language and family foundations:** language switching and family profiles already exist in the shared product.

### Current experience problems relative to the new strategy

| Existing pattern | Why it no longer fits | Redesign response |
|---|---|---|
| Welcome copy built around a child being unable to speak to a grandmother | Assumes a particular family situation and can sound guilt-based | Lead with ability, curiosity, and participation; let learners define their own reason |
| “Who are you learning for?” in primary onboarding | Makes the learner experience feel parent-led | Ask the learner what they want to do; handle payer/family setup separately |
| “What language connects you to home?” | Assumes every language choice is about heritage or home | Ask which language(s) they want to understand and use |
| Self-reported level used as a placement signal | Familiarity is not the same as demonstrated skill | Treat self-report as a hint; use the short diagnostic and ongoing evidence |
| Streak, XP, and level as prominent progress signals | Activity metrics do not prove communication ability | Keep motivation secondary; foreground demonstrated capabilities |
| A long linear level list | Does not accommodate uneven listening, vocabulary, and speaking ability | Make the recommended path skill-aware; retain the curriculum as a content source |
| Fixed lesson sequence | A learner may need listening practice but not another vocabulary introduction | Select activities by skill, goal, evidence, and content readiness |
| Practice, AI tutor, and social features grouped together | Different activities have different purposes and safety requirements | Separate targeted practice from any optional community experience |
| Community includes pods, partner matching, messaging, and calls | Open stranger-to-stranger interaction is not appropriate as a default for a teen-first product | Defer open matching and direct stranger contact; revisit only with robust age-appropriate safeguards |
| Profile combines public identity, referrals, streak mechanics, family, and settings | Too many unrelated concerns in one place | Simplify account, preferences, privacy, subscription, and family access |

### Existing visual baseline

The inspected Learn screen currently uses:
- brand green `#2E8B57`;
- warm background `#FAF7F2`;
- gold `#E8B33C`;
- indigo `#3B5BA5`;
- terracotta `#D97757`;
- a system sans-serif font stack;
- a content width capped around 520px;
- a fixed four-item bottom bar.

The current Learn screen includes a greeting, streak/XP/level summary, heritage nudge, continue card, progress card, instant-lesson action, and a filterable level list. The lesson flow includes an introduction, vocabulary, dialogue, context/grammar, and exercises.

The redesign should preserve the mobile-first discipline and recognisable warmth, but should not preserve the old information hierarchy simply because it already exists.

---

## Stage 2 — Product experience architecture

### Primary navigation

**Recommended primary navigation: four destinations.**

1. **Learn** — the guided path and the next useful action.
2. **Explore** — self-directed discovery by topic, situation, and intent.
3. **Practice** — targeted skill practice and review.
4. **Progress** — demonstrated abilities, evidence, and next steps.

Profile/settings should open from the avatar in the top bar rather than taking a primary tab.

**Community is not a primary destination in the first redesign.** The current pods, language partners, direct messaging, and calls should not be carried forward unchanged. A future community experience can be opt-in and age-appropriate, with clear moderation and privacy controls. Open one-to-one stranger matching, public voice/video calls, and unrestricted DMs should not be part of the teen experience.

### Core learner journeys

#### Journey A — New learner

Welcome → choose language(s) → choose communication goal(s) → self-reported familiarity → 3–5 minute diagnostic → provisional skill profile → account creation/save → personalised Learn home.

The diagnostic should not require a spoken recording. Speaking can remain unassessed if the learner skips it.

#### Journey B — Returning learner

Open app → Learn home → see recommended next activity and reason → start → complete activity → receive useful feedback → skill evidence updates → return to Learn.

#### Journey C — Learner who already knows some of the language

Choose language → state familiarity → diagnostic identifies uneven skills → skip or test out of familiar material without automatically claiming mastery → receive activities for the skills that need development.

#### Journey D — Self-directed exploration

Explore → search or browse a situation/topic → open a word, dialogue, or scene → learn/practise → save or add to the learner's path.

Exploration must not reset or disrupt the guided path.

#### Journey E — Targeted practice

Practice → choose a skill or recommended review → complete a short activity → see what was correct and what needs work → schedule review or return to the path.

#### Journey F — Progress and goal change

Progress → inspect a skill → see evidence and confidence → open recommended next activity.  
Profile/goal settings → change goal or language → recommendations reorganise without deleting previous evidence.

### Information architecture

| Area | Main contents |
|---|---|
| Learn | Current focus, recommended activity, continue path, skill snapshot, recent activity |
| Explore | Search, situations, topics, vocabulary, dialogues, scenes, saved items |
| Practice | Listening, vocabulary recall, sentence building, guided response, optional speaking, spaced review |
| Progress | Skill map, demonstrated capabilities, evidence history, milestones, recommendations |
| Profile | Account, languages, goals, preferences, privacy, audio/recording controls, theme, subscription |
| Family/payer | Subscription and family access, separated from the learner's day-to-day learning interface |

### Content model principles

- Organise learning around communicative outcomes, not only numbered levels.
- Keep the existing curriculum as a content source where it is accurate and reviewed.
- Each activity should identify the skill(s) it practises.
- Unreviewed language content must not be presented as verified or used as authoritative assessment evidence.
- Do not infer proficiency from completed levels alone.
- Distinguish an unassessed skill from a weak skill.
- Preserve the learner's ability to browse and choose.

---

## Stage 3 — Visual system

### Direction

**Contemporary, warm, editorial, and mobile-native in behaviour.**

It should feel credible for a 16-year-old and still appropriate for a 28-year-old. It should not look like a children's cartoon, a school LMS, a corporate dashboard, or a generic AI product.

The selected hybrid direction keeps:
- the current app's restrained surfaces, compact mobile layout, warm neutral background, clear hierarchy, and persistent navigation discipline;
- the newer ClearWords blue/green identity;
- the real-world, goal-oriented organisation found in mature language-learning products.

### Proposed colour tokens

These are design proposals for review, not final brand approvals.

| Token | Value | Use |
|---|---|---|
| Primary blue | `#0050C8` | Main actions, selected navigation, links, focus |
| Deep blue | `#003E9C` | Pressed/active primary states |
| Green accent | `#3EDCA1` | Positive learning states, progress accents, selected highlights |
| Warm canvas | `#F6F0E2` | Main light background |
| Surface | `#FFFFFF` | Lesson surfaces, sheets, inputs |
| Ink | `#1C1E21` | Primary text |
| Secondary text | `#6B6F76` | Supporting copy |
| Border | `#E5E1D8` | Dividers and quiet boundaries |
| Warm accent | `#E8B33C` | Rare emphasis, not routine status |
| Brown accent | `#8C6849` | Editorial/context accents only |

Rules:
- Green is not used as small text on white; use dark ink on green surfaces.
- Colour never carries meaning alone; pair states with labels/icons.
- Keep large saturated blocks rare.
- Dark mode gets its own tested surface, border, and text tokens rather than simply inverting the light palette.
- Preserve the current green `#2E8B57` as a legacy/reference colour during migration; do not mix both green systems arbitrarily.

### Typography

Use the platform system sans stack for the app to preserve a native feel:
`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.

Proposed hierarchy:
- Screen title: 26–28px, semibold/bold.
- Section title: 18–20px, semibold.
- Activity title: 20–24px, semibold.
- Body: 15–16px, regular.
- Supporting text: 13–14px.
- Metadata: 11–12px, used sparingly.

Avoid excessive uppercase micro-labels, decorative serif headings inside the app, and multiple competing font families.

### Spacing and shape

Use a 4px base spacing scale: 4, 8, 12, 16, 20, 24, 32, 40.

- Main horizontal page padding: 16–20px on phones.
- Section spacing: 24–32px.
- Standard controls: at least 44–48px high.
- Small radius: 10–12px.
- Standard surface radius: 14–16px.
- Large feature surface: 20px.
- Pill radius only for chips and compact status labels, not every button.

### Components

- **Top bar:** language selector on the left; avatar/profile on the right. No large decorative header.
- **Bottom navigation:** four destinations, consistent icon/label alignment, active state with both colour and clear visual treatment.
- **Primary button:** filled blue, strong label, full-width where it is the main mobile action.
- **Secondary button:** quiet outline or text button.
- **Activity row:** title, short purpose, skill label, duration only when known, clear tap affordance.
- **Audio player:** large reachable play/pause control, replay, playback state, transcript/text always available.
- **Progress indicator:** used for position within an activity, not as a substitute for proficiency.
- **Feedback:** explain the answer and accepted alternatives; avoid punitive red/green-only feedback.
- **Sheets/dialogs:** bottom sheets for short contextual choices; full-screen flows for immersive lessons and assessment.

### Motion and accessibility

- Use short, purposeful transitions (roughly 160–240ms).
- Keep motion subtle; no bouncing elements that distract from learning.
- Respect reduced-motion preferences.
- Support small screens and safe areas.
- Maintain readable contrast and large tap targets.
- Audio must be controllable and repeatable; text/transcripts should remain available.
- Never make speaking/recording compulsory.
- Provide clear loading, empty, error, disabled, and success states.

---

## Stage 4 — Screen-by-screen design specification

The following are the approved design direction and screen blueprints for the next design review. They are not production implementations.

### 1. Welcome

**Purpose:** Communicate the product promise without assuming a particular family situation.

Layout:
- ClearWords wordmark at top.
- One concise headline: **“Understand more. Join in.”**
- Supporting line: “Build the ability to understand and speak the Nigerian languages that matter in your life.”
- Primary CTA: **Get started**.
- Secondary action: **Log in**.
- Small language examples or a subtle real-life conversation visual; no guilt-based illustration.

Remove the old “Your name is Chika, but you can't speak to your grandmother” hook. It assumes a specific name, family role, and emotional problem.

### 2. Language selection

**Purpose:** Let the learner choose the language(s) they actually want to learn.

Layout:
- Title: “Which language do you want to learn?”
- Search field.
- Selectable rows for Yoruba, Igbo, Hausa, Nigerian Pidgin, Urhobo, and Itsekiri.
- Each row shows the language name and a short neutral descriptor.
- Allow multiple selections, but ask which one should be the active first learning path.
- Explain that languages can be added later.

Do not infer language choice from identity, surname, country, or family background. Do not use flags as the only language identifiers.

### 3. Goals

**Purpose:** Personalise the experience around something the learner wants to do.

Title: “What would you like to be able to do?”

Selectable goal options:
- Understand family conversations.
- Respond confidently.
- Speak with relatives.
- Follow everyday conversations and media.
- Build a foundation from zero.
- Express my own thoughts.

Allow multiple goals, then ask the learner to choose the most important one for now. Keep the copy practical and non-judgmental.

### 4. Familiarity

**Purpose:** Collect a starting hypothesis, not a proficiency score.

Title: “How familiar are you with this language?”

Options:
- I'm completely new to it.
- I know a few words and expressions.
- I understand some, but struggle to respond.
- I can respond, but forming sentences is difficult.
- I can hold simple conversations.
- I can have conversations, but fast/natural speech is difficult.

Include “I'm not sure.” State that the app will adjust after a few activities. Do not label the learner as beginner/intermediate/advanced based only on this answer.

### 5. Initial assessment

**Purpose:** Establish a provisional skill profile in 3–5 minutes.

Layout:
- Full-screen, distraction-free assessment.
- Small progress indicator and clear question count/section.
- One task at a time.
- Short instructions, readable language, obvious audio replay.
- No public ranking, streak, XP, or paywall during assessment.
- Speaking task is optional; skipping means “not assessed,” not zero.

Question types:
- Vocabulary recognition.
- Listening comprehension using reviewed native audio.
- Sentence/meaning comprehension.
- Optional production response, typed or recorded where appropriate.

Use separate skill estimates and confidence levels. The result screen should say what ClearWords has evidence for and what it has not assessed yet. Never claim pronunciation evaluation unless the underlying evaluation is reliable and validated for that language.

### 6. Learn home

**Purpose:** Make the next useful action obvious.

Top:
- Language selector.
- Avatar.
- Personal greeting, without a large decorative hero.

Main focus:
- Eyebrow: “YOUR NEXT STEP”.
- Activity title framed as an ability, e.g. **“Follow a simple family conversation.”**
- One-line reason: “Your listening is developing, so this short activity gives you more practice hearing familiar phrases.”
- Primary CTA: **Continue**.
- Duration only if the activity duration is known.

Below:
- “Your abilities” with 2–3 skill summaries and plain-language states (e.g. Building, Developing, Strong, Not assessed).
- “Explore something else” entry point.
- A compact recent activity/history area.

Do not lead with streak, XP, level, a long level list, or multiple competing cards. The home screen should have one dominant action.

### 7. Lesson

**Purpose:** Teach a usable communication outcome.

Lesson header:
- Back/close.
- Activity title.
- Quiet progress indicator.
- Language name.

Lesson sequence:
1. **Hear it:** play a reviewed recording; show the written expression and meaning.
2. **Understand it:** explain the situation and when the expression is used.
3. **See it in conversation:** show a short dialogue with speaker labels and audio.
4. **Try it:** one or two checks for meaning, recall, or sentence construction.
5. **Take it further:** optional response or real-world prompt.

Keep each step focused. Do not place vocabulary, grammar, dialogue, cultural notes, and several unrelated exercises on one crowded screen. Let the learner replay audio and revisit the text without losing their place.

### 8. Practice

**Purpose:** Improve a specific skill rather than open an unrelated toolbox.

Top:
- “Practice”
- Short description: “Work on the part of the language you want to improve.”

Main content:
- Recommended practice with a clear reason.
- Skill entry points: Listening, Vocabulary, Build a response, Speaking (optional), Review.
- Review queue based on prior learning.
- Short activity rows with clear descriptions.

Do not make an AI chat the default or imply that a chatbot is a verified language authority. AI features, if retained, must be clearly separated from reviewed curriculum and should not grade speech unless the evaluation is reliable.

### 9. Explore

**Purpose:** Preserve learner agency and curiosity.

Top:
- Search: “What do you want to understand?”
- Topic/situation categories:
  - Family conversations.
  - Greetings and introductions.
  - Food and everyday life.
  - Friends and social situations.
  - Expressing yourself.
  - Travel and places.
  - Plans and responsibilities.
  - Stories and expressions.

Within a topic, show a small set of relevant words, dialogues, and scenes. Make it possible to start an item immediately. Saving an item should be simple and should not require leaving the page.

### 10. Progress

**Purpose:** Show what the learner can do, what is still uncertain, and what to practise next.

Top:
- Selected language.
- A short statement of progress in plain language.

Skill list:
- Listening comprehension.
- Vocabulary.
- Sentence construction.
- Speaking.
- Reading.
- Writing.

Each skill shows:
- A descriptive state, not just a percentage.
- Evidence count or a short evidence summary.
- Last practised/assessed date where useful.
- A clear next activity.

Example:
- Listening — Developing; understands familiar phrases in clear speech.
- Vocabulary — Building; recognises common expressions.
- Speaking — Not assessed yet.

Keep confidence in the evidence distinct from estimated ability. A strong score based on two questions should not be displayed as a definitive proficiency claim.

### 11. Profile and settings

**Purpose:** Give the learner control without turning the profile into a social dashboard.

Sections:
- Account.
- Languages and learning goals.
- Learning preferences and reminders.
- Audio/recording and privacy controls.
- Appearance (light/dark).
- Subscription.
- Family access where applicable.
- Help, privacy, terms, sign out.

Remove public location/bio/referral mechanics from the core learner profile unless there is a validated product need. Family billing and parent access should be separated from private learner activity.

### 12. Community (deferred)

Do not carry the current Community tab forward unchanged in the first redesign.

The current experience includes pods, language-exchange matching, direct messages, and calls. That creates a materially different safeguarding and moderation requirement for a product whose primary audience includes teenagers.

If community is reintroduced:
- Start with moderated, purpose-led group activities.
- Do not expose a minor's private contact details.
- Do not provide open one-to-one stranger matching or unrestricted DMs/calls to teen accounts.
- Keep community optional; core learning must work without it.
- Define reporting, blocking, moderation, age separation, and parental controls before design or implementation.

---

## Key screen hierarchy and wireframe notes

### Learn

```
[Language ▼]                                  [Avatar]

Good evening
Your next useful step is ready.

┌──────────────────────────────────────────┐
│ YOUR NEXT STEP                           │
│ Follow a simple family conversation      │
│ A short listening activity, based on     │
│ what you have been practising.           │
│ [ Continue ]                             │
└──────────────────────────────────────────┘

YOUR ABILITIES
Listening       Developing
Vocabulary      Building
Speaking        Not assessed

Explore something else  →
Recently practised
```

### Lesson

```
[Close]      Understand a greeting       2 of 5

LISTEN
[          Play audio          ]

Ẹ káàárọ̀
Good morning

When would you use this?
[Short contextual explanation]

[ Replay ]                     [ Continue ]
```

### Practice

```
Practice
Choose what you want to strengthen.

Recommended for you
[Listening activity] [Start]

Listening
Vocabulary recall
Build a response
Speaking (optional)
Review
```

### Progress

```
Your progress                         [Language ▼]

You are getting better at understanding
familiar expressions.

Listening            Developing
Vocabulary           Building
Sentence building    Needs practice
Speaking             Not assessed
Reading              Not assessed
Writing              Not assessed

[See evidence]     [What to practise next]
```

---

## Stage 4 review checklist

Before moving to usability testing or implementation, review these decisions:

- [ ] The welcome screen does not rely on guilt or assume a family situation.
- [ ] The learner, not the parent, is the centre of onboarding.
- [ ] Multiple languages are supported without forcing simultaneous learning.
- [ ] Self-reported familiarity is not treated as a placement score.
- [ ] Assessment can be completed without recording speech.
- [ ] Learn has one dominant next action.
- [ ] Explore is genuinely self-directed.
- [ ] Practice is skill-based.
- [ ] Progress distinguishes ability, confidence, and unassessed skills.
- [ ] Community is deferred until age-appropriate safeguards are designed.
- [ ] Light and dark themes, loading/error/empty states, and accessibility are covered.
- [ ] All language examples and audio used in the designs are reviewed before they are presented as authoritative.

## External design references

These references inform principles, not a visual copy:
- [Duolingo — Core tabs redesign](https://blog.duolingo.com/core-tabs-redesign/): consistency across headers, typography and spacing; simplicity should not remove clarity; containers should serve a purpose.
- [Babbel — Using the app on mobile](https://support.babbel.com/hc/en-gb/articles/360029715892-Using-the-Babbel-app-on-a-mobile-device): clear separation of Learn, Practice, Speak and Progress mental models.
- [Babbel — From old-school structure to learning for real-life situations](https://www.babbel.com/en/magazine/from-old-school-structure-to-learning-for-real-life-situations): units organised around specific real-life outcomes.
- [Apple Human Interface Guidelines — Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars): tab bars are for top-level destinations and should preserve navigation context.

---

## Stage 4 completion boundary

This document completes the design-grounding work through screen specification. It does **not** authorise:
- changing production app files;
- changing backend APIs or schemas;
- replacing authentication;
- altering curriculum or audio mappings;
- implementing assessment scoring;
- enabling or removing social features in the live app.

The next stage is prototype and usability testing. Only after the screen direction is approved should implementation planning begin.
