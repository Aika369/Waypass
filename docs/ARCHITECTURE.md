# Architecture

## Principles

1. **Rules decide, language models read and write.** Eligibility is computed by
   `js/engine.js`, plain deterministic code. The same profile and the same record always
   give the same answer.
2. **Unknown is never yes.** A missing, hidden or unconfirmed fact gives "need to clarify"
   and a concrete question.
3. **Every answer has a source.** Each record carries the official URL and the date it was
   last checked. Records checked more than 30 days ago are flagged.
4. **The person decides.** Nothing is submitted for them. Sensitive facts are used only
   with consent and only if they entered them.

## Engine rules

For each requirement the engine returns `pass`, `fail` or `unknown` with a reason code.

| Rule | Behaviour |
| --- | --- |
| Missing or hidden fact | `unknown` (`field_missing`) |
| Documentary fact (GPA, tests, work experience) not confirmed by a document | `unknown` (`field_unconfirmed`), unless the stated value already fails |
| GPA | Compared only on a scale the programme publishes a minimum for; otherwise `unknown` (`gpa_scale_mismatch`). Grades are never converted by guesswork |
| Age | Counted on the date the programme names (`at`). With no date named, the deadline and start date are both tried; if they disagree, `unknown` |
| Language tests | Any one accepted test is enough; a certificate that expires before the deadline is `unknown` |
| Sensitive criteria (`is_sensitive`) | `unknown` unless the person consented and entered the fact |
| Per-country rules (`country_rules`) | A covered country gets its application route; an uncovered one is `unknown` |
| `applies_if` | A requirement written for other countries is skipped |
| Deadline passed or status closed | `fail`, whatever the profile says |

Aggregation: any `fail` gives **Not eligible**; otherwise any `unknown` gives **Need to
clarify**; otherwise **I qualify**.

Eligibility is not competitiveness. A separate "application strength" estimate is planned
and must never change the eligibility group.

## Profile

A profile is a list of facts. Each fact has a status: self-reported, document attached,
counselor confirmed, or hidden. The life stage (school to professional) changes which
sections are required and which documents can be built; it does not change the facts.

Waypass does not store passport numbers, family financial data, or passwords for
application portals.

## Why no server yet

This version proves the matching logic and the profile model before any personal data is
collected. Accounts and storage come with the legal review, not before it.
