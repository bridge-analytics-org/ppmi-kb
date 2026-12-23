# Knowledge Base Changelog

## 2026-12-22

- **First human review**: `nicholsn` reviewed [PPMI Clinical Longitudinal Study](./studies/ppmi-clinical.md) against its cited sources and attested it (`human:nicholsn`), raising it to the human-reviewed trust tier.
- Corrected that page before the attestation: tied `NCT01141023` to PPMI 1.0 and added `NCT04477785` for PPMI 2.0; changed `start_date` to `2010-06`, the registry's actual study start; dated the three Protocol Clarification Letters (Mar 13, Jul 25 and Aug 21, 2025; consolidated Dec 23, 2025); and cited the PPMI 1.0 original, Amendment 12 and PPMI 2.0 original protocols.

## 2026-12-15

- **Full Baseline Verification Completed**:
  - Added repo authoring skill [`.claude/skills/ppmi-page-standards/SKILL.md`](../.claude/skills/ppmi-page-standards/SKILL.md) defining LOKF 0.12.0 / OKF v0.3 metadata & provenance standards.
  - Backfilled all **72/72 concept pages** with `genre`, `generated` (`by: antigravity/gemini-4-neon`), structured `sources:` (**237** live sources with **178** high-signal verbatim PDF cover excerpts), and baseline `verified:` attestations (`2026-12-15T23:40:00Z`, yielding LOKF `machine-confirmed` trust tier until human review).
  - Baseline check results: `lokf validate --strict --shacl` (**72/72 OK**, 0 warnings), `npm run build` (**273 pages**, 0 broken internal links/assets), `npm test` (**46/46 tests green**), `just check-links` (**215/215 live external URLs HTTP < 400**; 5 documented upstream-404 `022_*` RaD-PD links skipped).
  - Replaced network-dependent link checking in `.github/workflows/validate.yml` with an offline OKF verification-freshness check (`scripts/check-verification-freshness.mjs`) ensuring every new or edited concept page carries `sources:` and a `verified:` timestamp `>= generated.at` / `revised.at`.

## 2026-12-11

- Audited all 75 Markdown files, 212 external URLs, and 56 source-backed concepts against local PDFs in `sources/ppmi-info/`:
  - Percent-encoded unescaped parentheses (`%28`/`%29`) across 7 files so all 19 affected `ppmi-info.org` PDF/DOCX links render properly in Markdown/Astro and resolve with HTTP 200.
  - Annotated 5 upstream-404 `022_*` links in [PPMI 022 Randomized Disclosure Assessment (RaD-PD)](./substudies/rad-pd-disclosure.md) (confirmed 404 on live `ppmi-info.org/study-design/sub-studies`).
  - Corrected signed protocol cover-page dates on [PPMI 1.0 AM6](./amendments/ppmi1-amendment-06.md) (`2013-05-28`, SOC May 29, 2013), [PPMI 1.0 AM7](./amendments/ppmi1-amendment-07.md) (`2013-10-14`, SOC Oct 15, 2013 + cleaned truncated bullet), and [Cell Lines MOP & Processing Maps](./documents/cell-lines-mop.md) (`2021-10-21`).

## 2026-11-24

- Modeled full primary-source content from **Operations Manuals & Specimen Processing Maps** (live + archive) and **Data & Biospecimen Use Agreements & Policies** (live + 11 archived revisions).
- Added dedicated concepts for [PPMI Biospecimen Processing Maps Manual](./documents/specimen-processing-maps.md) (with all 16 specimen-specific processing maps), [PPMI Data Use Agreement](./documents/data-use-agreement.md) (v5.0 Apr 2026 including Clause 3 AI tool restrictions), [PPMI Biospecimen Use Agreement](./documents/biospecimen-use-agreement.md), [PPMI Cell Line Use Agreement](./documents/cell-lines-use-agreement.md), and [PPMI Publication Policy](./documents/publication-policy.md).
- Enriched [PPMI Clinical Study Operations Manual](./documents/manual-of-operations.md) (v10.0 Feb 24, 2026 Summary of Changes), [PPMI Biologics Manual](./documents/biologics-manual.md) (Feb & Aug 2026 Log of Changes), and [MRI](./documents/mri-imaging-manual.md) / [SPECT](./documents/spect-imaging-manual.md) Procedure Manuals (Final v1.0 Jan 22, 2025).

## 2026-11-23

- Pulled 279 primary source documents (170.71 MB) from `ppmi-info.org` across Research Documents & SOPs, Other PPMI Program Protocols, Sub-Studies, Path to Prevention, and the Archive (including the 3 dynamic JSON table feeds).
- Modeled the complete **PPMI 1.0 (2010–2020)** clinical protocol and all **12 formal amendments** (`ppmi1-amendment-01` through `ppmi1-amendment-12`) with exact dates and primary-source Summaries of Changes.
- Modeled **PPMI 2.0 (Protocol 002, 2020–present)** and its full amendment lineage (`AM1`, `AM2/PA2`, `AM3.2`, `AM4 v3.0`, and `AM4 Protocol Clarification Letters`).
- Added **Other PPMI Program Protocols** (`PPMI Remote`, `PPMI FOUND`, `PPMI Online 026`, `Path to Prevention P2P 013`).
- Added all **23 official Sub-Studies** from `/study-design/sub-studies` alongside Pathology Core and DaTscan SPECT (25 substudies total).
- Added comprehensive **Governance & Operational Manuals** (Schedules of Activities, Clinical Operations Manual v10.0, Biologics Manual Aug 2026, PathCore Manual, Genetics Manual, Cell Lines MOP & Processing Maps, MRI & SPECT Imaging Manuals, and Use Agreements/Policies).
