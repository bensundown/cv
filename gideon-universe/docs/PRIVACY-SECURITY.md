# Privacy, child safety and security

This describes what the software does. It is not legal advice; the parent running it is the
"responsible party" under POPIA for their own family's data.

## What is stored (on your server only)

| Data | Why | Kept |
|---|---|---|
| Parent email, password hash (scrypt) | sign-in | until account deletion |
| Child's first name, optional birth year | greeting; age-expectation comparison | until deletion |
| Answers: skill, right/wrong, hints, time taken, mistake pattern | the learner model | default 730 days (configurable); the model summary stays |
| Explicit signals ("too hard", "bored" …) and activity events | adapt and report | with the model / last events |
| Tutor conversations | parent oversight | default 30 days; can be switched off (then never stored) |
| Uploaded files and their analysis | parent's records | until the parent deletes them |
| Consent record (what, when, version) | accountability | until account deletion |

**Not collected:** camera images, emotion or biometric data, location, contacts, device
identifiers, advertising data. There are no ads, no analytics, no social features, no contact
with other people, and no third-party scripts or fonts.

## POPIA principles → implementation

- **Consent of a competent person:** setup cannot complete without the guardian and processing
  consents; AI use is a separate optional consent, recorded with date and version.
- **Minimality:** first name only; birth year optional; no surname, school or address fields.
- **Purpose limitation:** data is used only to adapt lessons and report to the parent.
- **Retention:** parent-set periods, enforced by a purge job at start-up and every 6 hours.
- **Access / correction / deletion:** dashboard → download everything as JSON; delete chat,
  uploads, all progress, or the whole account (cascade delete + database vacuum); the parent
  can also correct the model ("knows it" / reset).
- **Security safeguards:** below.
- **Cross-border transfer:** only if the parent enables AI; see next section.

## What leaves the server when AI is enabled

Sent to Anthropic's API, over TLS, per request:
- the child's typed or transcribed question, after removing the child's name, emails, links,
  phone/ID numbers and street addresses;
- up to 8 recent chat turns (same scrubbing), the current topic, and the status of at most 12 skills;
- for uploads: the file the parent chose to upload, and their note.

Never sent: name, email, birth year, the full skill model, answer history.
Messages matching wellbeing phrases (possible harm or distress) are **not sent at all**: the
child gets a fixed reply asking them to tell a trusted adult, and the parent sees a notice.
Check Anthropic's current data-retention terms for API traffic before enabling.

Voice input uses the browser's speech recognition, which on most devices sends audio to the
browser vendor (Google/Apple). The app never records or stores audio. If that is not
acceptable, do not use the microphone button; typing works everywhere.

## Child-safety behaviour

- Fixed, non-AI replies for: wellbeing concerns, unsuitable topics, prompt-injection attempts.
- AI output is screened (blocked terms, links removed, length limit); on failure the built-in
  tutor answers instead.
- AI-written questions are labelled "AI", validated, and wait for parent approval by default.
- The tutor is instructed to admit uncertainty; the built-in tutor refuses to guess.
- The app states it is a learning tool, not a diagnostic or therapeutic one, and makes no
  inferences about emotions, attention or diagnoses.
- No streaks, loss, timers, leaderboards, loot or scarcity.

## Security measures

- scrypt password hashing; minimum 10 characters; rate limiting on login and unlock.
- Opaque 256-bit session tokens, only SHA-256 hashes stored; HttpOnly, SameSite=Lax cookies
  (`Secure` when `GU_SECURE_COOKIES=1`).
- Parent API requires a separate, expiring elevation on top of the session.
- State-changing requests must be same-origin JSON (CSRF defence).
- Content-Security-Policy `script-src 'self'`; no inline scripts; user and AI text is inserted
  as text nodes, never as HTML.
- Parameterised SQL throughout; upload type and size limits; path traversal blocked.
- Activities are data, validated against a schema; no generated code is executed.

## Not done (be aware)

- No independent penetration test or code audit.
- No encryption at rest - protect the server and the `data/` folder (disk encryption, user
  permissions); backups contain the same data.
- No email verification or password-reset flow: if the parent password is lost, an
  administrator must reset it in the database.
- Safety filters are keyword-based and will miss things; they are a backstop, not a substitute
  for a parent being nearby and reading the chat log now and then.
