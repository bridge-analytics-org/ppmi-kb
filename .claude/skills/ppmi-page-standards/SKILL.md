---
name: ppmi-page-standards
description: Author, audit, or upgrade any ppmi-kb concept page so it strictly follows LOKF 0.12.0 / OKF v0.3 specs and schema/ppmi.yaml and renders the full Details, Knowledge Graph, and Provenance & Review metadata tables.
---

# PPMI Knowledge Base Page Standards (LOKF / OKF v0.3)

## Purpose

Every concept page in `knowledge/` renders three structured metadata blocks on the
published site (`src/components/ConceptPage.astro`):

1. **Details table (`<dl class="fields">`)** — populated from the concept's typed
   attribute slots in `schema/ppmi.yaml`.
2. **Knowledge graph (`<section class="relations">`)** — populated from typed
   relation slots (`appliesToStudy`, `amendmentOf`, `supersedes`, etc.).
3. **Provenance and review (`<section class="provenance">`)** — populated from
   OKF v0.3 lifecycle and provenance fields (`status`, `generated`, `revised`,
   `verified`, `stale_after`, and structured `sources` with verbatim `excerpt`s).

Use this skill whenever creating a new page, editing an existing page, or
backfilling metadata so every page in `ppmi-kb` is complete, schema-valid, and
source-traceable.

## When to use

- Adding a new `Study`, `Substudy`, `Cohort`, `Protocol`, `ProtocolAmendment`,
  `StudyDocument`, `AssessmentSchedule`, or `Explanation` under `knowledge/`.
- Auditing or upgrading existing pages to populate the full OKF v0.3 metadata
  and provenance table (`generated`, `revised`, `verified`, `sources`, `genre`).
- Verifying that a PR passes LOKF `--strict` SHACL validation and `npm test`.

---

## 1. Directory, IRI, and Class-Specific Slots (`schema/ppmi.yaml`)

Every concept's `id` MUST equal `https://bridge-analytics-org.github.io/ppmi-kb/<dir>/<slug>`
matching its file path `knowledge/<dir>/<slug>.md`.

| `type` | Directory | Domain Attribute Slots (Details Table) | Typed Relation Slots (Knowledge Graph) |
|---|---|---|---|
| `Study` | `studies/` | `phase`, `start_date`, `end_date`, `sponsor`, `clinicaltrials_gov_id` | `hasSubstudy`, `hasCohort`, `hasProtocol` |
| `Substudy` | `substudies/` | `study_status`, `start_date`, `end_date` | `substudyOf`, `hasProtocol` |
| `Cohort` | `cohorts/` | `target_enrollment` | `appliesToStudy` |
| `Protocol` | `protocols/` | `version`, `effective_date`, `approval_date` | `appliesToStudy`, `appliesToSubstudy`, `hasAmendment`, `latestAmendment`, `supersedes`, `supersededBy` |
| `ProtocolAmendment` | `amendments/` | `amendment_number`, `version`, `approval_date`, `effective_date`, `summary_of_changes`, `rationale` | `amendmentOf`, `supersedes`, `supersededBy`, `appliesToStudy`, `appliesToSubstudy`, `appliesToCohort` |
| `StudyDocument` | `documents/` | `document_type`, `version`, `release_date` | `appliesToProtocol`, `appliesToStudy` |
| `AssessmentSchedule` | `documents/` | `visit_schedule` | `appliesToProtocol` |
| `Explanation` | root or `explanations/` | *(LOKF core slots)* | `about`, `references`, `hasPart`, `isPartOf` |

Populate **every** slot attested by the primary source so the top **Details**
table is complete. Do not invent values for unattested slots (e.g., omit
`end_date` for ongoing studies).

---

## 2. Full LOKF / OKF v0.3 Metadata & Provenance Frontmatter

Include the full OKF v0.3 metadata block on every authored or updated page so
the **Provenance and review** table renders completely:

```yaml
---
id: https://bridge-analytics-org.github.io/ppmi-kb/amendments/ppmi1-amendment-03
type: ProtocolAmendment
title: "PPMI 1.0 Protocol Amendment 3"
description: >-
  Concise 1–2 sentence factual summary grounded in the primary source.
tags:
  - amendment
  - ppmi-1.0
  - clinical-protocol
genre: reference          # reference | explanation | how-to | tutorial (Diátaxis)
status: stable            # draft | stable | deprecated
stale_after: "2027-01-01" # optional: ISO date/datetime when a recheck is due

# --- Domain slots from schema/ppmi.yaml (populate all attested fields) ---
amendment_number: "PPMI 1.0 AM3"
version: "4.1"
approval_date: "2011-07-15"
effective_date: "2011-07-15"
summary_of_changes: "Added SWEDD Schedule of Activities and study rationale."
amendmentOf:
  - https://bridge-analytics-org.github.io/ppmi-kb/protocols/ppmi-1-0-clinical-protocol
appliesToStudy:
  - https://bridge-analytics-org.github.io/ppmi-kb/studies/ppmi-clinical
supersedes:
  - https://bridge-analytics-org.github.io/ppmi-kb/amendments/ppmi1-amendment-02
supersededBy:
  - https://bridge-analytics-org.github.io/ppmi-kb/amendments/ppmi1-amendment-04

# --- OKF v0.3 Provenance & Verification (populates Provenance & review table) ---
generated:
  by: antigravity/gemini-4-neon   # OKF §7 actor: <tool>/<version> or human:<id>
  at: 2026-12-15T00:00:00Z     # UTC ISO-8601 timestamp of latest meaningful edit
revised:                       # optional: record subsequent edits
  by: human:erinrainaldi
  at: 2026-12-15T00:00:00Z
verified:                      # append-only history; only entries >= generated.at count
  - by: human:erinrainaldi
    at: 2026-12-15T00:00:00Z
sources:                       # REQUIRED: primary source(s) backing this page
  - resource: https://www.ppmi-info.org/sites/default/files/docs/archives/Amendment-3.pdf
    title: "PPMI 1.0 Protocol Amendment 3 (Version 4.1, Jul 15, 2011)"
    author: organization:mjff-ppmi
    last_modified: "2011-07-15"
    excerpt: "The Parkinson’s Progression Markers Initiative (PPMI) | Date of Protocol: July 15, 2011 | Final Version: 4.1"
---
```

### Provenance & Trust-Tier Rules (LOKF 0.12.0)

- **Actor syntax (OKF §7)**: Use `<producer>/<version>` for tools (e.g.,
  `claude-code/claude-opus-4-5`, `antigravity/gemini-4-neon`) and `<scheme>:<id>`
  for people/groups (`human:<github-handle>`, `team:<name>`, `organization:<id>`,
  `process:<id>`). Never use an IRI as an actor string.
- **Trust tier calculation**:
  - Only `verified` events with `at >= generated.at` count as **current**.
  - A current `human:<id>` entry yields `human-reviewed`.
  - Current non-human entries only yield `machine-confirmed`.
  - No current entries yields `unverified`.
  - Always keep earlier `verified` entries for audit history; append new ones.
  - Never write a `human:<handle>` entry as part of authoring. A person adds
    one only through `.claude/skills/attest-human-review`, and CI rejects it
    unless that person authored or approved the pull request.
- **Structured `sources` with `excerpt`**:
  - Every `sources[]` item requires `resource` (a live `https://` URL to
    `ppmi-info.org`, `clinicaltrials.gov`, or `doi.org`).
  - Include a short verbatim `excerpt` quoting the exact cover-page date,
    version, or eligibility rule so reviewers can verify accuracy directly in
    the PR diff.
  - Because LOKF 0.12.0 scopes relative `sources[].id` per concept, multiple
    pages may cite the same protocol PDF with different `excerpt` quotes.

---

## 3. Markdown Body & Link Standards

1. **One concept per file**, starting with `# <Title>` (stripped automatically on
   the rendered page by `remark-strip-leading-title.mjs`, preserved on GitHub).
2. **Relative internal links**: Always link sibling/other concepts relatively
   (`../protocols/ppmi-clinical-protocol.md`), never root-relative (`/protocols/...`).
3. **Percent-encode parentheses in URLs**: Replace literal `(` and `)` in
   external URLs with `%28` and `%29` so CommonMark/Astro parsers never truncate
   links.
4. **Known upstream 404s**: If an official `ppmi-info.org` URL is broken
   upstream, preserve it for provenance and append `*(upstream 404)*` on the
   same line.
5. **Clean prose**: No truncated list bullets, no binary/control bytes, and no
   references to private repositories or local filesystem paths.
6. **Bundle registration**: Register every new concept in `knowledge/index.md`
   and record notable updates in `knowledge/log.md`.

---

## 4. Required Verification Before Opening a PR

Run all checks locally and confirm 100% pass:

```bash
# 1. Strict LOKF + LinkML + SHACL validation (0.12.0)
uvx --from 'lokf[build,shacl]==0.12.0' lokf validate knowledge --check-refs --check-ids --shacl --strict

# 2. Full static site build + unit & KB integrity test suite
npm run build && npm test

# 3. Live external primary-source URL check
node scripts/check-external-links.mjs
```
