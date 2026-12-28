# Decision desk — design and QA rationale

The product starts with a real decision, not a catalog of fictional cases. The new
entry route groups the experience into Today / Decisions / Library and preserves
the practice, XP, scoring, original case URLs and existing practice history.
No new course, customer, payment or AI service is represented as active.

**Design**: HB identity and existing morning.webp mark, Executive Edge (HB-P03):
Egyptian blue #03203D anchors identity and the decision workspace, stone blue
#639CC5 signals active navigation and process, and scarlet #EB2F33 is reserved for
the next non-destructive primary action. Neutral paper remains for reading and forms.
Black action labels on scarlet meet AA; Egyptian blue on stone blue meets AA.
Semantic error, warning and success retain distinct labeled states. The palette
updates the active decision desk only; archived exercises and their assets stay intact.
Vazirmatn typography, eight-pixel
spacing, responsive RTL navigation, quiet status and visible field labels.
The home surface has one prominent action: due review, unfinished draft or new
decision, in that order. On mobile the global navigation is persistent except
while editing. Forms use explicit draft saves and revision-based conflict checks.
Evidence and uncertainty are separate. A saved commitment cannot be edited in
place; the later outcome is appended. The user can explicitly remove an entry
after a confirmation or export it to retain a copy.

Pattern benchmarks, not copied visuals/content: published HBR Executive,
Farnam Street, Reforge, Headway, Day One and Vistage membership descriptions,
marketing pages and available product screenshots, reviewed on 28 December 2026.
The recurring task, curated library, practical work artifact and review
accountability are the relevant patterns.

**Assets**: all artwork is existing repository material. No new raster
images, third-party logos, tracking or remote APIs were added.
**Data limits**: localStorage only; not encrypted, not an account, not synced,
not a backup service. Treat exports as sensitive; no confidential information on
shared devices. Storage failures report temporary mode, and malformed existing
records are not overwritten. Revision checking detects stale-form saves; local
browser storage is not a transactional multi-user database.
**Acceptance**: browser tests cover the decision flow, validation, local
persistence, export, storage corruption/denial, stale revision, search and
responsive RTL. Actual commercial value and willingness to pay require separate
research, not an internal UI score.
