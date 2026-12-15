# Waypass

Waypass keeps one profile for a person's whole education and career, checks it against the
published requirements of scholarships, programmes, competitions and fellowships, and
explains every answer.

This repository is the first working version. It runs entirely in the browser, with no
server and no build step.

## What works today 

| Page | What it does |
| --- | --- |
| `index.html` | Landing page in English, Russian and Kazakh, with a quick eligibility check |
| `profile.html` | The lifetime profile: six life stages, platform character limits, consistency checks, document exports |
| `opportunities.html` | Every opportunity matched against the saved profile, in three groups: I qualify, need to clarify, not eligible |

The three pages share one eligibility engine (`js/engine.js`) covered by tests.

## What is not real yet

- **All opportunities are fictional.** `data/opportunities.json` shows the record format.
  No real programme has been entered or verified.
- **The sample profile is fictional.** "Dana Seitkali" is not a real person.
- **Nothing is stored on a server.** A profile lives only in the visitor's browser
  (`localStorage`). There are no accounts, so a profile does not follow a person between devices.
- **The waitlist form does not save sign-ups.**
- **Prices on the landing page are pilot hypotheses**, not tested prices.
- **Kazakh text has not been reviewed by a native speaker.**
- The profile and opportunities pages are English-only.

## Run it

```sh
npm run serve      # http://localhost:8080  (the pages load JSON, so open them through a server)
npm test           # eligibility engine tests, Node 20+
```

## Layout

```
index.html, profile.html, opportunities.html   pages
js/engine.js          eligibility rules (pure functions)
js/explain.js         turns results into sentences, EN / RU / KZ
js/sample-profile.js  the fictional sample profile
data/opportunities.json   example records
tests/                engine tests
docs/                 architecture, data format, roadmap
```

## Before real people use it

1. Replace the example records with real programmes, each with its official source and check date (`docs/DATA.md`).
2. Legal review of personal-data rules, including consent for users under 18.
3. Accounts and server-side storage (`docs/ROADMAP.md`).
4. Trademark and domain check for the name "Waypass".

Waypass is independent. It is not affiliated with or endorsed by any programme, university
or application platform it mentions.
