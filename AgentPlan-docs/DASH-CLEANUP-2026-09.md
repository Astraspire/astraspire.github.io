# DASH CLEANUP — 2026-09-06 (PLAN-DASH-2026-09)

**Purpose:** Record every non-standard dash that was found on the site and how it was fixed, for future reference / review.

**The problem:** The public-facing site (`astraspire.github.io`) was littered with en-dashes (`—`, U+2013), em-dashes (`—`, U+2014), and non-breaking hyphens (`‑`, U+2011). These are AI-generated punctuation that humans rarely type. Only a normal hyphen-minus (`-`, U+002D) is allowed, and only for date ranges / compound words.

**Scope:** Public-facing site text ONLY. Source of truth = `my-app/src/App.jsx` (all visible content) + `my-app/index.html` (title/meta). `App.css` dashes were all inside comments (not rendered), so left alone. Comments/docs/README may keep any punctuation.

## Files changed
- `my-app/src/App.jsx` — every visible dash rewritten context-aware (commas, colons, "i.e.", semicolons; date-range en-dashes → normal hyphen).
- `my-app/index.html` — title + meta description em-dash → normal hyphen.
- Rebuilt (`npm run build`) → regenerated root `index.html` + `assets/`.
- Pruned stale hashed JS/CSS chunks from root `assets/` (only the two referenced files remain).

## Every original dash location in App.jsx (line numbers are the ORIGINAL pre-edit file)

| Line | Char | Original context | Fix applied |
|---|---|---|---|
| 90 | U+2011 | `AI‑assisted research` | → `AI-assisted` |
| 91 | U+2011 x3 | `real‑time, beat‑synchronized 25‑pad loop system` | → normal hyphens |
| 132 | U+2014 | title: `AI Memory Controller — Local Open WebUI Memory System (Python)` | → `-` |
| 149 | U+2014 | bullet: `...system prompts — a functional retrieval-augmented generation (RAG) workflow.` | → `, a functional ...` |
| 161 | U+2014 | title: `LetsMath Study Buddy — Self-Contained Study Web App (Python)` | → `-` |
| 171 | U+2014 | bullet: `...flashcards and quizzes — first AI-assisted build using a cloud coding assistant...` | → `, the first AI-assisted build...` |
| 182 | U+2014 | title: `YGO Life Point Tracker — Two-Player Web App (Python)` | → `-` |
| 192 | U+2014 | bullet: `...self-contained web application — first LOCAL AI project (Gemma 4E4B via Cline on VS Code).` | → `, the first LOCAL AI project...` |
| 240 | U+2014 | education heading: `Associate of Science — Computer Science, SNHU` | → `-` |
| 246 | U+2013 + U+00B7 | edu note: `Achieved 2026 · Honors — now pursuing a B.S. ...` | → `Achieved 2026 with Honors; now pursuing a B.S. ...` (dot removed too) |
| 273 | U+2014 | AI Systems bullet: `...at runtime — automated via scheduled prompt loops, no manual edits required.` | → `at runtime, i.e., automated via scheduled prompt loops (no manual edits required).` |
| 283 | U+2014 | AI Systems bullet: `Not coding — an agentic-workflow design showcase demonstrating how local AI can be orchestrated for adaptive learning.` | → `Not coding: an agentic-workflow ...` |
| 426 | U+2014 | console.log: `Summary selected — open summary tab` | → `Summary selected: open summary tab` |
| 427 | U+2014 | console.log: `Technical Skills selected — fetch tech skills tab` | → `...: ...` |
| 428 | U+2014 | console.log: `Projects selected — load projects tab` | → `...: ...` |
| 430 | U+2014 | console.log: `AI Systems selected — open AI systems tab` | → `...: ...` |
| 468 | U+2013 | dateRange: `2025 – Present` | → `2025 - Present` (normal hyphen) |
| 470 | U+2014 | bullet (RAG workflow, duplicated from 149) | → `, a functional ...` |
| 474 | U+2192 | aiNotes tooltip: `...writing code → envisioning full systems...` | **left as-is** (arrow, not a dash; flagged for follow-up) |
| 479 | U+2013 | dateRange: `2025 – Present` | → `2025 - Present` |
| 504 | U+2014 | bullet: `...built by Perplexity — both the 'computer' variant and regular Perplexity did the actual building.` | → `...by Perplexity, since both the 'computer' variant...` |
| 507 | U+2014 | aiNotes: `First AI-assisted build — mostly experimenting to see what AI could do.` (second em-dash in same string) | → `First AI-assisted build, mostly experimenting...` |
| 511 | U+2013 | title: `Freelance Work (2020 – 2023)` | → `(2020 - 2023)` |
| 512 | U+2013 | dateRange: `2020 – 2023` | → `2020 - 2023` |
| 547 | U+2014 | alt text: `Danny Fetter — Profile Picture` | → `Danny Fetter - Profile Picture` |

## Summary card (added later, line ~441)
| Line | Char | Original context | Fix applied |
|---|---|---|---|
| 441 | U+2014 | summary: `...self-directed learning — President's List and Honor Roll recipient.` | → `..., President's List and Honor Roll recipient.` |

## my-app/index.html (line numbers)
| Line | Char | Original context | Fix applied |
|---|---|---|---|
| 7 | U+2014 | title: `Danny Fetter — Full-Stack Development • Edge-Driven AI Workflow` | → `Danny Fetter - ...` (`•` left as-is, it's a bullet not a dash) |
| 8 | U+2014 | meta description: `Danny Fetter — full-stack developer...` | → `Danny Fetter - ...` |

## Verification (post-build)
- Scanned every file in the deployed site (`assets/*.js`, `assets/*.css`, root `index.html`) for U+2013/U+2014/U+2011/U+2012/U+2212 → **0 found**.
- Also grepped built JS for escaped `\u20xx` forms → none.
- Stale asset chunks pruned: only `assets/index-CR8ZZ-MW.js` + `assets/index-BAU5TMXS.css` remain (the two referenced by index.html).

## Known non-dash artifacts left in place (out of scope — not dashes)
- U+2192 right-arrow (`→`) appears twice: once in a source comment (L207, not rendered), once inside an `aiNotes` tooltip on L474. Not a dash; flagged if you want arrows cleaned too.
