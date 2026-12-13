# Security & Code Audit — `astraspire.github.io`

**Date:** 2026-12-13 (local, 13:xx EST)
**Auditor:** Spectra.Omega (personal agent for Danny Fetter)
**Target:** `/home/b0f66bdc/SPECTRA-FOLDER/Repos/astraspire.github.io`
**Scope:** Report-only. No fixes applied. Every bug, flaw, and security issue catalogued with reproduction method, impact, and recommended patch.
**Repo state at audit:** `main` at `f3f423c`, 6 commits ahead of `origin/main`, working tree clean. Branches: `main`, `edits`, `origin/edits`.

---

## 0. Executive Summary

The live site is a small static portfolio (vanilla HTML/CSS/JS + an SVG force-layout map) hosted on GitHub Pages. The **code itself is low-risk**: no server-side logic, no forms (contact is `mailto:`), no inline scripts, no inline event handlers, no data URIs, no API keys in the working tree.

The **significant findings are all in git history and document metadata**, not the live code:

| # | Finding | Severity | Category |
|---|---------|----------|----------|
| 1 | React app + 8+ build bundles committed to history | 🔴 High | History bloat / info exposure |
| 2 | `my-app/` source (package.json, eslint, src/) in history | 🟠 Medium | Info disclosure |
| 3 | Resume DOCX has tracked changes (6 `w:ins`) | 🟠 Medium | Document integrity |
| 4 | Resume DOCX misleading metadata (2013 date, author=python-docx, 0 words) | 🟡 Low | Data quality |
| 5 | External links missing `rel="noopener"` | 🟡 Low | Web security |
| 6 | Google Fonts stylesheet missing SRI | 🟡 Low | Supply chain |
| 7 | No Content-Security-Policy | 🟡 Low | Web security |
| 8 | Resume DOCX embedded thumbnail + random asset filenames | 🟢 Info | Metadata leakage |
| 9 | Project-card external links missing `target="_blank"` | 🟢 Info | UX/consistency |
| 10 | `rel="me"` on non-verification links | 🟢 Info | Semantic misuse |
| 11 | `main.js` protocol-detection heuristic | 🟢 Info | Code quality |
| 12 | Email address exposed in plaintext (HTML, JS, DOCX) | 🟢 Info | Spam exposure |

Detailed sections below.

---

## 1. Methodology

The audit used a layered approach, each layer independent so a failure in one doesn't blind the others:

1. **Working-tree static analysis** — Read `index.html`, `js/main.js`, `css/styles.css`, `README.md` in full. Grep for inline scripts, event handlers, data URIs, external URLs, and link attributes.
2. **Git history forensics** — `git log --all`, `git ls-tree -r` at historical commits, `git show` of historical files, full-history grep for secret patterns across all blobs.
3. **Binary/document inspection** — `unzip -p` on the DOCX (it's a ZIP of XML) to read `word/document.xml`, `docProps/core.xml`, `docProps/app.xml`, `customXml/`, and check for tracked-change markup.
4. **Cross-consistency checks** — Compared education dates and copy between the DOCX resume and the HTML site.
5. **Secret scanning** — Regex over the entire history for GitHub tokens (`ghp_`, `gho_`), OpenAI keys (`sk-`), AWS keys (`AKIA…`), Bearer tokens, and `api_key=`/`secret=` assignments.

All commands are reproduced verbatim in **Appendix A** so the work is fully reproducible.

---

## 2. Systems Involved

| System | Role | Why it matters for the audit |
|--------|------|------------------------------|
| **GitHub Pages** | Static hosting for `astraspire.github.io` | No server-side headers are set by the app — CSP, `X-Content-Type-Options`, etc. are governed by the platform, not the repo. Findings here are platform-config, not code. |
| **Git** | Version control | The history is a first-class artifact. Secrets, old builds, and source trees that were ever committed are recoverable by anyone with repo access — including the user themselves. |
| **Open WebUI** | Agent runtime / tool harness | The agent that manages this repo (Spectra) runs here. The DOCX was authored by `python-docx` (a library, not a human). |
| **python-docx** | DOCX generation library | Its default metadata (author="python-docx", template=Normal.dotm, default timestamps) is embedded in every generated resume. |
| **Google Fonts** | External CDN for web fonts | Loaded via a `<link>` with no Subresource Integrity — a supply-chain trust boundary. |
| **Vite + React** | Former site framework | Committed to history (see Finding 1). Still recoverable. |
| **Microsoft Word / Mac Word** | DOCX authoring tool | Detected via `docProps/app.xml` (`Application: Microsoft Macintosh Word`). |

---

## 3. Findings (Detailed)

### 🔴 Finding 1 — React app + 8+ build bundles committed to git history

**Severity:** High (information disclosure + repo bloat)

**What was found:**
Commit `45ab3b6` ("Sync build bundle to latest App.jsx") and its siblings (`a3153fc`, `5a4859b`, `716d16a`, `2c4956e`, `765c7b6`) contain a **complete Vite + React application** under `my-app/`, plus minified production bundles under `assets/index-*.js`. The site was later swapped to the current static site in `cb1d3ec` ("swap: Plan C replaces React app as the live site") and the React version was reverted in `445de86`.

Files present in the React commit `45ab3b6`:
```
my-app/.gitignore
my-app/README.md
my-app/eslint.config.js
my-app/index.html
my-app/package-lock.json
my-app/package.json
my-app/public/DannyFetter-Resume_11-4-25.pdf
my-app/public/vite.svg
my-app/src/App.css
my-app/src/App.jsx
my-app/src/main.jsx
my-app/src/assets/512profileFetter.jpg
my-app/src/assets/DannyFetter-Resume.pdf
my-app/src/assets/SNHU-Associate-Degree_Danny-Fetter_CS-2026.pdf
my-app/src/assets/abl_wide-logo.jpg
my-app/src/assets/dannyFetter-2026portfolioPicture.jpg
my-app/src/assets/dannyFetter-resume2026.docx
my-app/src/assets/dannyFetter-resume2026.pdf
my-app/src/assets/dfetterProfilePic.jpg
my-app/src/assets/logo-snhu.png
my-app/src/assets/saeDiplomaDanny.jpg
my-app/src/assets/snhu_AS_degree.png
```
Plus 8 minified JS bundles and 6 CSS bundles in `assets/`, plus profile pictures and diploma images at the repo root.

**How found:**
```bash
git ls-tree -r --name-only 45ab3b6
git log --all --oneline -- build/App.jsx
git show 45ab3b6:my-app/package.json
git count-objects -v        # 428 loose objects
```

**Impact:**
- **Information disclosure:** The `my-app/package.json` and `package-lock.json` reveal the exact dependency tree and versions used at that point in time. If any had known CVEs, they're now public. `eslint.config.js` reveals linting/build setup.
- **Asset exposure:** Multiple profile-picture variants (`QPqCyiQ3`, `DDyaTfXj`, `512profileFetter`, `dfetterProfilePic`, `DannyFetter-2026portfolioPicture`) and diploma images are recoverable — old/unwanted versions linger in history.
- **Repo bloat:** 428 loose objects, 8+ minified bundles. `git count-objects -v` reports `size: 8987` KB of loose objects. The history is carrying an entire second application that is no longer live.
- **Reversibility risk:** Anyone can `git checkout 45ab3b6` and run the old React app.

**Recommended patch:**
- Run `git filter-repo` (or `git filter-branch` / BFG Repo-Cleaner) to remove `my-app/`, `assets/index-*.js`, `assets/index-*.css`, and the orphaned image variants from history.
- Alternatively, add a `.gitignore` rule and accept that history retains them (lower effort, less clean).
- After rewriting history, force-push and have collaborators re-clone.

---

### 🟠 Finding 2 — `my-app/` source tree (package.json, eslint, src/) in history

**Severity:** Medium (information disclosure)

**What was found:**
The full source tree of the former React app is recoverable (see Finding 1's file list). `my-app/package.json` lists dependencies; `my-app/eslint.config.js` reveals config; `my-app/src/App.jsx` and `my-app/src/main.jsx` are the source.

**How found:**
```bash
git show 45ab3b6:my-app/package.json
git show 45ab3b6:my-app/eslint.config.js
git show 45ab3b6:my-app/src/App.jsx
```

**Impact:** Reveals the developer's toolchain, dependency versions, and the old app's source logic. Also exposes the internal structure (`src/assets/`, `public/`) and the fact that the site went through a React→static rewrite.

**Recommended patch:** Covered by Finding 1's `git filter-repo` remediation.

---

### 🟠 Finding 3 — Resume DOCX contains tracked changes (6 `w:ins`)

**Severity:** Medium (document integrity)

**What was found:**
The resume DOCX (`assets/dannyFetter-resume2026.docx`, 386,685 bytes) contains **6 `w:ins` (insertion) tracked-change elements** in `word/document.xml`. This means the document has outstanding tracked insertions — content that was added via Track Changes but may not have been accepted/rejected.

**How found:**
```bash
unzip -p assets/dannyFetter-resume2026.docx word/document.xml \
  | grep -oiE "w:tracking|w:moveFrom|w:moveTo|w:ins|w:del|w:commentRangeStart|w:commentRangeEnd|<w:comment" \
  | sort | uniq -c
# Output: 6 w:ins
```

**Impact:**
- Tracked changes can render differently across Word versions and cloud editors (Google Docs, Word Online), potentially showing/hiding content unexpectedly.
- For a **professional resume**, outstanding tracked changes are a liability — a reviewer opening it in Word may see markup, or the final rendered text may differ from what was intended.
- If the tracked insertions contain content that was meant to be temporary, it could accidentally be accepted and shipped.

**Recommended patch:**
- Open the DOCX in Microsoft Word → Review → Accept All Changes (or Reject All), then save.
- Programmatically strip `w:ins`/`w:del`/`w:moveFrom`/`w:moveTo` markup via python-docx or a script before distributing.
- Verify the final rendered text matches the intended resume after acceptance.

---

### 🟡 Finding 4 — Resume DOCX has misleading metadata

**Severity:** Low (data quality / professionalism)

**What was found:**
`docProps/core.xml` and `docProps/app.xml` in the DOCX contain:
- `<dc:creator>python-docx</dc:creator>` — author is the library, not Danny Fetter.
- `<dcterms:created>2013-12-23T23:15:00Z</dcterms:created>` and `<dcterms:modified>2013-12-23T23:15:00Z</dcterms:modified>` — default template timestamp, not the real creation/modification date.
- `<cp:revision>1</cp:revision>` — revision counter at 1.
- `<Words>0</Words>`, `<Characters>0</Characters>`, `<Lines>0</Lines>`, `<Paragraphs>0</Paragraphs>` — counts not populated (python-docx doesn't compute them).
- `<Template>Normal.dotm</Template>` — generic template.
- `<Application>Microsoft Macintosh Word</Application>` — tool detection.

**How found:**
```bash
unzip -p assets/dannyFetter-resume2026.docx docProps/core.xml
unzip -p assets/dannyFetter-resume2026.docx docProps/app.xml
```

**Impact:**
- Anyone inspecting the file's properties sees author "python-docx" and a 2013 date — unprofessional and inaccurate for a job-seeking resume.
- Zero word/character counts mean the file won't populate preview metadata correctly in some viewers.

**Recommended patch:**
- After generating with python-docx, set `core_properties.author = "Danny Fetter"`, `.last_modified_by`, `.created`, `.modified`, and optionally compute word/character counts.
- Or open in Word → File → Info → Properties → Author, and let Word recompute counts.

---

### 🟡 Finding 5 — External links missing `rel="noopener"`

**Severity:** Low (web security)

**What was found:**
- **index.html footer LinkedIn link:** `rel="me" target="_blank"` — **missing `rel="noopener"`**.
- **index.html footer Handshake link:** `rel="me" target="_blank"` — **missing `rel="noopener"`**.
- **index.html footer GitHub link:** `rel="me"` — no `target="_blank"` at all.

The `rel="noopener"` attribute prevents a newly opened window/tab from accessing the `window.opener` object of the originating page. Without it, a malicious target page can redirect the origin page via `window.opener.location`. This is a standard hardening for any `target="_blank"` link.

**How found:**
```bash
grep -niE "target|rel=" index.html | grep -iE "linkedin|handshake|github|me"
```

**Impact:** Tab-nabbing / reverse-tab-nabbing risk if any linked external site is compromised. Low practical risk for known-good targets (LinkedIn, GitHub, Handshake), but it's a well-known baseline hardening.

**Recommended patch:** Add `rel="noopener"` to both footer external links. (The project-card links already have `rel="noopener"` — see Finding 9 for the inverse issue.)

---

### 🟡 Finding 6 — Google Fonts stylesheet missing Subresource Integrity (SRI)

**Severity:** Low (supply-chain)

**What was found:**
```html
<link href="https://fonts.googleapis.com/css2?...&display=swap" rel="stylesheet">
```
No `integrity` attribute. Note that the `fonts.gstatic.com` preconnect link correctly uses `crossorigin` (good), but the stylesheet link itself does not.

**How found:**
```bash
grep -nE "fonts|stylesheet|preconnect" index.html
```

**Impact:**
- Google Fonts is a first-party CDN, so risk is low, but without SRI a MITM or a compromised Google Fonts endpoint can inject arbitrary CSS (including fonts that exfiltrate data via CSS `url()` or alter the page layout/UX for an attack).
- The inconsistent `crossorigin` handling (preconnect has it, stylesheet doesn't) is a minor correctness gap.

**Recommended patch:**
- Add an `integrity` hash for the fonts stylesheet (generate via a SRI generator, pin the version).
- Add `crossorigin="anonymous"` to the stylesheet `<link>` to match the preconnect.

---

### 🟡 Finding 7 — No Content-Security-Policy (CSP)

**Severity:** Low (web security)

**What was found:**
No `Content-Security-Policy` HTTP header and no `<meta http-equiv="Content-Security-Policy">` in `index.html`.

**How found:**
```bash
grep -niE "content-security-policy|CSP" index.html   # (no match)
```
(Note: GitHub Pages serves static files; CSP would need to be set via a `_headers` file or GitHub Pages settings, not the HTML. This is noted as a platform-config gap.)

**Impact:** Without a CSP, the browser has no allowlist for script/style sources. If an XSS vector were ever introduced (e.g., via injected content), there's no policy to restrict where code can run. Low practical risk for a static site with no inline scripts, but it's a baseline defense-in-depth control.

**Recommended patch:**
- Add a `_headers` file (GitHub Pages supports it) with a restrictive CSP, e.g.:
  ```
  /*
      Content-Security-Policy: default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self'
  ```
- Pin the exact external sources actually used (Google Fonts, Google Fonts preconnect).

---

### 🟢 Finding 8 — Resume DOCX embedded thumbnail + random asset filenames

**Severity:** Informational (metadata leakage)

**What was found:**
- `docProps/thumbnail.jpeg` (8,324 bytes) — an embedded preview thumbnail inside the DOCX.
- Asset filenames contain random suffixes: `dannyFetter-2026portfolioPicture-BbgooWmf.jpg`, `dannyFetter-resume2026-BWPmFjxP.docx`, `saeDiplomaDanny-nq7RwI9v.jpg`, `snhu_AS_degree-D1NfUpq3.png`, etc.

**How found:**
```bash
unzip -l assets/dannyFetter-resume2026.docx
ls -la assets/
```

**Impact:**
- The embedded thumbnail is harmless but adds ~8 KB.
- The random suffixes (e.g., `-BbgooWmf`, `-BWPmFjxP`) are characteristic of files uploaded through an external tool (likely Open WebUI's file handling or an AI image host). They reveal the tooling pipeline used to generate/manage assets, which is a minor information-disclosure concern.

**Recommended patch:**
- Rename assets to clean, stable filenames (e.g., `assets/resume2026.docx`, `assets/profile.jpg`) to remove tool-specific fingerprints.
- Optionally strip the thumbnail if not needed.

---

### 🟢 Finding 9 — Project-card external links missing `target="_blank"`

**Severity:** Informational (UX / consistency)

**What was found:**
Project-card external links set `rel="noopener"` but **do not** set `target="_blank"`. The JS logic in `js/main.js`:
```js
if (link.href && link.href.indexOf("http") === 0) {
    link.rel = "noopener";
    link.target = "_blank";
}
```
This *does* add both attributes at runtime for links starting with `http`. But the static HTML on the cards lacks `target="_blank"`, so:
- If JS fails to load or runs after render, the card links open in the same tab (navigating away from the portfolio) — poor UX.
- The `rel="noopener"` is set in JS but `target="_blank"` depends on the same JS.

**How found:**
```bash
grep -nE "target|rel|noopener" js/main.js
```

**Impact:** Inconsistent external-link behavior. Links that open in the same tab break the "explore more" experience; links relying on JS for `_blank` fail if JS is disabled.

**Recommended patch:**
- Add `target="_blank" rel="noopener"` directly in the HTML for all external links (don't rely on JS).
- Harden the JS protocol check: use `link.href.startsWith("http://") || link.href.startsWith("https://")` instead of `indexOf("http") === 0` (the latter also matches non-protocol strings like `httpfoo://`).

---

### 🟢 Finding 10 — `rel="me"` on non-verification links

**Severity:** Informational (semantic misuse)

**What was found:**
- Footer GitHub link: `rel="me"` (no `target`).
- Footer LinkedIn link: `rel="me" target="_blank"`.
- Footer Handshake link: `rel="me" target="_blank"`.

`rel="me"` is a **identity-verification** mechanism (microformats / rel-me) that links a website to a social-media identity for ownership verification. It has **no security function** for opening links. Applying it to every footer link is semantically incorrect and provides no benefit — it's noise.

**How found:**
```bash
grep -niE "rel=\"me\"" index.html
```

**Impact:** Minor semantic clutter. A verifier tool might misread the site's verified identities. No functional harm.

**Recommended patch:** Remove `rel="me"` from footer links unless the intent is specifically identity verification. Keep `rel="noopener"` for external `target="_blank"` links.

---

### 🟢 Finding 11 — `main.js` protocol-detection heuristic

**Severity:** Informational (code quality)

**What was found:**
```js
if (link.href && link.href.indexOf("http") === 0) {
    link.rel = "noopener";
    link.target = "_blank";
}
```
`indexOf("http") === 0` matches any href beginning with the literal substring "http", including invalid schemes like `httpfoo://`. A more correct check distinguishes `http://` and `https://` explicitly, or uses `link.protocol === "http:" || link.protocol === "https:"`.

**How found:**
```bash
grep -nE "indexOf|http|noopener|target" js/main.js
```

**Impact:** Extremely low practical risk (the only links are known-good external URLs and `mailto:`/`#` anchors, which correctly don't match). But the heuristic is fragile and could misclassify a future link scheme.

**Recommended patch:** Replace with `link.protocol === "http:" || link.protocol === "https:"` or `link.href.startsWith("http://") || link.href.startsWith("https://")`.

---

### 🟢 Finding 12 — Email address exposed in plaintext

**Severity:** Informational (spam exposure)

**What was found:**
`danny-fetter@outlook.com` appears in:
- `index.html` (footer + `<a href="mailto:...">`).
- `js/main.js` (the `mailto:` construction).
- `assets/dannyFetter-resume2026.docx` (the resume text).

**How found:**
```bash
grep -rniE "mailto|@outlook" index.html js/main.js
```

**Impact:** Plausible for a contact page, but a plaintext email in HTML/JS is an easy target for spam-harvesting bots. The DOCX embeds it in the document body (not just metadata), so it's extractable by anyone who downloads the resume.

**Recommended patch:**
- Optionally obfuscate the email in HTML/JS (e.g., split across entities, or build it from parts) to slow harvesters.
- Accept the exposure for the DOCX (it's meant to be read by humans).

---

## 4. Cross-Consistency Check: Resume vs. Site

**Result: Consistent.** Education dates match between the DOCX resume and the HTML site:
- A.S. Computer Science, 2026, with Honors ✓
- B.S. Computer Science, expected 2028 ✓
- President's List Fall 2024; Honor Roll 2024–2026 ✓
- MeritPages link `meritpages.com/dfetter` present in both ✓

No date or factual discrepancies found between the two resume formats.

---

## 5. Secret Scan Results

**Result: No secrets found in working tree or full git history.**

Patterns scanned (all negative):
```
ghp_[a-zA-Z0-9]{10,}   — GitHub personal access tokens
gho_                    — GitHub OAuth tokens
sk-[a-zA-Z0-9]{10,}     — OpenAI-style keys
AKIA[0-9A-Z]{16}        — AWS access key IDs
Bearer [A-Za-z0-9]      — Bearer tokens
api[_-]?key\s*[=:]\s*['\"]?[A-Za-z0-9]{12}
secret\s*[=:]\s*['\"]?[A-Za-z0-9]{16}
```

The only "secret-like" strings in history are the **random asset filename suffixes** (e.g., `-BbgooWmf`, `-BWPmFjxP`) and image hashes in the React bundles — these are content-addressed filenames, not credentials.

The React bundles (`assets/index-*.js`) contain only external URLs (`github.com/Astraspire/*`, `linkedin.com/in/danny-fetter`, `app.joinhandshake.com/profiles/dfetter`, `react.dev/errors/`) — **no API keys, tokens, or environment variables**.

---

## 6. Severity Heat Map

```
🔴 High     | Finding 1 (React app + bundles in history)
🟠 Medium   | Finding 2 (my-app source in history), Finding 3 (DOCX tracked changes)
🟡 Low      | Finding 4 (DOCX metadata), Finding 5 (missing noopener),
              Finding 6 (Google Fonts SRI), Finding 7 (no CSP)
🟢 Info     | Findings 8–12 (metadata leakage, UX, semantics, code quality, spam)
```

---

## 7. Recommended Remediation Order

1. **[High]** `git filter-repo` to purge `my-app/`, `assets/index-*.js/.css`, and orphaned image variants from history. Re-push.
2. **[Medium]** Accept all tracked changes in the DOCX resume; set correct metadata (author, dates, word count).
3. **[Medium]** Optionally purge the DOCX thumbnail if unwanted.
4. **[Low]** Add `rel="noopener"` to footer LinkedIn/Handshake links.
5. **[Low]** Add SRI + `crossorigin` to the Google Fonts stylesheet link; set a `_headers` CSP file.
6. **[Info]** Add `target="_blank" rel="noopener"` directly in HTML for project-card external links; harden the `main.js` protocol check.
7. **[Info]** Clean asset filenames; remove `rel="me"` from footer links if not used for verification.

---

## Appendix A — Reproducible Commands

```bash
# 1. Repo state
cd /home/b0f66bdc/SPECTRA-FOLDER/Repos/astraspire.github.io
git log --all --oneline -20
git status
git branch -a
git count-objects -v

# 2. Secret scan across full history
git log -p --all 2>/dev/null | grep -iE \
  "ghp_[a-zA-Z0-9]{10,}|gho_|sk-[a-zA-Z0-9]{10,}|AKIA[0-9A-Z]{16}|Bearer [A-Za-z0-9]|api[_-]?key\s*[=:]\s*['\"]?[A-Za-z0-9]{12}|secret\s*[=:]\s*['\"]?[A-Za-z0-9]{16}" \
  | head -20

# 3. React app in history
git ls-tree -r --name-only 45ab3b6
git log --all --oneline -- build/App.jsx
git show 45ab3b6:my-app/package.json
git show 45ab3b6:assets/index-6clCituZ.js | grep -ioE "https?://[a-zA-Z0-9./_-]+" | sort -u

# 4. DOCX inspection (it's a ZIP)
unzip -l assets/dannyFetter-resume2026.docx
unzip -p assets/dannyFetter-resume2026.docx word/document.xml \
  | grep -oiE "w:ins|w:del|w:tracking|w:comment" | sort | uniq -c
unzip -p assets/dannyFetter-resume2026.docx docProps/core.xml
unzip -p assets/dannyFetter-resume2026.docx docProps/app.xml
unzip -p assets/dannyFetter-resume2026.docx customXml/item1.xml

# 5. Link attribute audit
grep -niE "target|rel|noopener|mailto" index.html
grep -niE "indexOf|http|noopener|target" js/main.js

# 6. External URLs
grep -noE "https?://[a-zA-Z0-9./_?=&%-]+" index.html js/main.js | sort -u

# 7. Inline scripts / event handlers / data URIs
grep -niE "onclick|onload|onerror|javascript:|eval\(|<script[^>]*>|src=\"data|href=\"data" index.html js/main.js
```

---

## Appendix B — Live External URLs (Confirmed)

| URL | Location | `rel` / `target` |
|-----|----------|------------------|
| `https://github.com/Astraspire` | index.html header + footer | `rel="me"` (no target) |
| `https://horizon.meta.com/world/23950032601329826` | index.html | internal JS handling |
| `https://github.com/Astraspire/AstroBeatLab` | project cards | JS adds `noopener` + `_blank` |
| `https://github.com/Astraspire/memory_tool_owui` | project cards | JS adds `noopener` + `_blank` |
| `https://github.com/Astraspire/EPK` | project cards | JS adds `noopener` + `_blank` |
| `https://github.com/Astraspire/LwDevWeb` | project cards | JS adds `noopener` + `_blank` |
| `https://github.com/Astraspire/LetsMath_StudyBuddy` | project cards | JS adds `noopener` + `_blank` |
| `https://meritpages.com/dfetter` | index.html | — |
| `https://linkedin.com/in/danny-fetter` | index.html footer | `rel="me" target="_blank"` (no noopener) |
| `https://app.joinhandshake.com/profiles/dfetter` | index.html footer | `rel="me" target="_blank"` (no noopener) |
| `mailto:danny-fetter@outlook.com` | index.html + js/main.js | — |
| `https://fonts.googleapis.com/css2?...` | index.html | no SRI |
| `https://fonts.gstatic.com` (preconnect) | index.html | `crossorigin` (good) |
