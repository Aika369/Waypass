# Opportunity records

Records live in `data/opportunities.json`. Every published record must come from the
programme's official page, not from an aggregator, and must be re-checked regularly.

## Fields

| Field | Meaning |
| --- | --- |
| `id` | Stable identifier |
| `fictional` | `true` for example records. Real records omit it |
| `title`, `organizer`, `host_country` | As the organiser writes them; country as ISO code |
| `type` | scholarship, programme, competition, conference, internship, fellowship, grant |
| `stages` | Who it is for: school, ug, ms, phd, postdoc, pro |
| `deadline` | ISO date-time with the organiser's time zone |
| `start_date` | When the programme starts (used for age rules) |
| `status` | open or closed |
| `funding.coverage`, `funding.summary` | full or partial; one-line summary in en, ru, kk |
| `applicant_costs` | What the applicant pays, in en, ru, kk |
| `apply_url` | Official application page |
| `source.url`, `source.verified_at`, `source.verified_by` | Official page, date checked, who checked |
| `builds` | Profile sections it strengthens: research, publications, honors, work, references, activities, skills |
| `requirements` | List of requirements, below |
| `country_rules` | Optional: `covered` countries and their `routes` when rules differ by sending country |

## Requirements

```json
{ "id": "r1", "criterion": "citizenship", "op": "in", "value": ["KZ", "KG"],
  "evidence_quote": "exact words from the official page", "confidence": 0.97 }
```

| Criterion | Operators | Notes |
| --- | --- | --- |
| `citizenship`, `residence` | in, not_in | ISO country codes. These are different facts; do not merge them |
| `stage` | in | |
| `grade` | between, >=, <=, == | School grade |
| `degree_completed` | >= | 0 none, 1 secondary, 2 bachelor's, 3 master's, 4 doctorate |
| `years_since_graduation` | <= | |
| `age` | <=, >=, between | Add `"at": "deadline"`, `"start"` or a date, as the programme states |
| `gpa` | >= | `scale` is required; `scales` holds minimums the programme publishes for other scales |
| `language_en` | >= | `value` is an object of accepted tests, e.g. `{ "ielts": 6.5, "toefl": 90 }` |
| `test` | >= | With `"test": "sat"` |
| `work_months` | >= | |
| any, with `"is_sensitive": true` | == | For example gender. Checked only with consent |

Add `"applies_if": { "citizenship": ["UZ"] }` to a requirement that holds only for some countries.

## Adding a real programme

1. Open the official page. Record the URL and today's date.
2. Enter only what the page states. If a rule is ambiguous, leave it out and note it.
3. Copy the exact sentence for each requirement into `evidence_quote`.
4. Run `npm test`.
5. Have a second person check the record against the page before it is published.
