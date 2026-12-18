# PPMI Study Knowledge Base

A [LOKF (Linked Open Knowledge Format)](https://lokf.nolan-nichols.com) knowledge base cataloging all study-level information for the **Parkinson's Progression Markers Initiative (PPMI)**, including study phases, companion substudies, participant cohorts, master protocols, and protocol amendments over time.

Every concept in `knowledge/` is authored as human-readable Markdown with typed, LinkML-backed YAML frontmatter. Together they project simultaneously into:
- An **Astro** static site with declarative navigation views (`/views/*`), concept pages, and full-text search (`/search`).
- An interactive **Cytoscape** knowledge graph explorer (`/graph`) and exportable JSON-LD (`/graph.jsonld`).
- An interactive **chronological timeline view** tracing protocol versions and amendments over time (`/temporal/evidence`).
- An interactive **LinkML schema browser** (`/schema`).
- A validated RDF knowledge graph conforming to LinkML and W3C SHACL shapes.

---

## What is in it

| Section | What it holds |
|---|---|
| `knowledge/studies/` | Top-level initiatives: PPMI Clinical Longitudinal Study (NCT01141023), PPMI Online (026), PPMI Remote, PPMI FOUND, and Path to Prevention (P2P 013) |
| `knowledge/substudies/` | 25 embedded & companion substudies (PET/SPECT imaging, Digital Health, Gait, Pathology, Syn-One, LITE, Cognitive Activities, etc.) |
| `knowledge/cohorts/` | Participant cohorts & arms: De Novo PD, Prodromal / At-Risk (RBD, hyposmia), Healthy Controls, SWEDD, Genetic (LRRK2, GBA, SNCA) |
| `knowledge/protocols/` | Master clinical and remote protocols governing study visits and procedures |
| `knowledge/amendments/` | Formal protocol amendments tracked chronologically with approval dates, effective dates, summary of changes, and rationale |
| `knowledge/documents/` | Study governance and operational documents: Schedule of Activities (SOA), Manual of Operations (MOP), biospecimen SOPs |
| `schema/ppmi.yaml` | The LinkML domain schema extending LOKF core with study, substudy, cohort, protocol, and amendment models |
| `lokf.views.yaml` | Declarative table and relation views displayed across the site |

---

## Domain Schema & Concept Types

`schema/ppmi.yaml` extends `schema/lokf.yaml` with dedicated clinical research types:

| Concept Type | Purpose | Examples |
|---|---|---|
| `Study` | Umbrella clinical research initiative or major phase | PPMI Clinical Longitudinal Study, PPMI Online |
| `Substudy` | Specialized, companion, or embedded substudy | Digital Health Substudy (Verily StudyWatch), Post-Mortem Pathology, DaTscan SPECT |
| `Cohort` | Defined participant group or study arm | De Novo PD, Prodromal, Healthy Control, SWEDD, Genetic Cohort |
| `Protocol` | Master regulatory and operational trial specification | PPMI 1.0 Clinical Protocol, PPMI 2.0 Clinical Protocol (002), PPMI Online Protocol (026), P2P Master Protocol (013) |
| `ProtocolAmendment` | Formal amendment modifying study criteria or procedures over time | PPMI 1.0 AM1–AM12 (2010–2017); PPMI 2.0 (002) AM1, AM2, AM3.2, AM4 v3.0 & Clarification Letters (2020–2025) |
| `StudyDocument` | Operational or governance document | Schedule of Activities (SOA), Manual of Operations (MOP) |
| `AssessmentSchedule` | Protocol-specific assessment visit cadence | PPMI Visit Cadence Matrix |

### Key Relations

- `amendmentOf`: Links a `ProtocolAmendment` to its parent `Protocol`.
- `supersedes` / `supersededBy`: Establishes lineage between consecutive protocol amendments over time.
- `appliesToStudy` / `appliesToSubstudy` / `appliesToCohort`: Links protocols, amendments, and documents to relevant studies, substudies, and participant cohorts.
- `substudyOf` / `hasSubstudy`: Connects substudies to parent umbrella studies.
- `hasProtocol`: Associates governing protocols with studies and substudies.

---

## Toolstack

This knowledge base is built with the open LOKF + LinkML + Astro stack:

1. **LOKF Toolkit (`lokf==0.12.0`)**: Parses frontmatter, validates against LinkML & SHACL, projects to RDF/Turtle/JSON-LD, and exports graph artifacts via `uvx`.
2. **LinkML (`schema/ppmi.yaml` + `schema/lokf.yaml`)**: The single source of truth for all concepts, slots, types, and relations.
3. **Astro 7 (`astro.config.mjs`)**: High-performance static site generator with client-side hydration for graph visualizations, search, and timelines.
4. **Cytoscape.js (`cytoscape` + `cytoscape-fcose`)**: Interactive graph explorer with dynamic layout, neighborhood scoping, and predicate filtering.
5. **Mermaid.js**: In-browser diagram rendering for study workflows and protocol hierarchies.
6. **Just (`justfile`)**: Command runner for setup, validation, development, building, and RDF export.
7. **Node.js Test Runner**: Automated test suite covering schema validation, path resolution, Markdown rewriting, search ranking, and temporal ordering.

---

## Quickstart

### Prerequisites

- **Node.js**: `>=22.23.4` (tested on Node 25)
- **uv / uvx**: Fast Python package runner (`https://docs.astral.sh/uv/`)
- **just**: Command runner (`brew install just`)

### Commands

```bash
# Install site dependencies (once; package-lock.json is committed)
just setup

# Run live development server with hot reload, search, and graph explorer
just dev

# Validate the bundle against schema/ppmi.yaml (relation targets, IDs, SHACL conformance)
just validate

# Run unit tests
npm test

# Full CI build check (validate + static site build)
just check

# Build the production static site (output: dist/)
just site

# Interactive SPARQL endpoint + graph explorer over the bundle (via uvx)
just serve

# Export bundle to RDF Turtle
just rdf

# Export bundle to linked relational CSV tables
just tables
```

---

## Adding New Protocols & Amendments

To add a new protocol version or amendment:

1. Create a new markdown file in `knowledge/amendments/` (e.g. `knowledge/amendments/amendment-14.md`).
2. Include the required frontmatter:
   ```yaml
   ---
   id: https://bridge-analytics-org.github.io/ppmi-kb/amendments/amendment-14
   type: ProtocolAmendment
   title: Protocol Amendment 14
   description: Summary of the amendment...
   amendmentOf:
     - https://bridge-analytics-org.github.io/ppmi-kb/protocols/ppmi-clinical-protocol
   amendment_number: "Amendment 14"
   approval_date: "2022-01-15"
   effective_date: "2022-02-01"
   supersedes:
     - https://bridge-analytics-org.github.io/ppmi-kb/amendments/amendment-13
   appliesToStudy:
     - https://bridge-analytics-org.github.io/ppmi-kb/studies/ppmi-clinical
   summary_of_changes: Key changes...
   rationale: Clinical or operational justification...
   status: stable
   ---
   ```
3. Register the new concept in `knowledge/index.md` and log the update in `knowledge/log.md`.
4. Run `just check` to ensure schema validation and site build succeed.

---

## Trust tiers

Every concept page ends with a **Provenance and review** section that shows who generated the page, its sources, and a **Trust tier** derived from the page's `verified:` entries:

- **`human-reviewed`**: a named person (`human:<github-handle>`) has read the page against its cited source documents and attested that it matches.
- **`machine-confirmed`**: an automated agent checked the page's dates, versions and criteria against the excerpts in `sources:`, and no person has yet reviewed it. Treat it as a careful draft.
- **`unverified`**: nothing has attested the page since it was generated or last revised.

The source documents are always authoritative. To report an error, see [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## Publishing to GitHub Pages

The site deploys automatically via `.github/workflows/pages.yml` on every push to `main`.

1. Go to repository **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Nothing else to set: the workflow reads the repository's Pages URL and builds for it, so the site works at `https://bridge-analytics-org.github.io/ppmi-kb/` when the repository is public and at the generated `*.pages.github.io` host while it is private.

---

## Source Attribution

Study-level summaries and structured metadata in this knowledge base are derived from publicly available study documentation published by the **Parkinson's Progression Markers Initiative (PPMI)**, sponsored by **The Michael J. Fox Foundation for Parkinson's Research (MJFF)**, at [ppmi-info.org](https://www.ppmi-info.org/study-design/research-documents-and-sops).

This repository does **not** redistribute source protocols, SOPs, CRFs, or scraped tables from `ppmi-info.org`. All linked source documents remain the property of PPMI / MJFF, are hosted at `ppmi-info.org`, and are outside the scope of this repository's license.

---

## License

The **content** — the knowledge bundle in `knowledge/`, the domain schema `schema/ppmi.yaml`, this documentation, and the site pages and graph exports generated from them — is licensed under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/). See [`LICENSE-CC-BY-4.0`](./LICENSE-CC-BY-4.0).

The **software** — the site in `src/`, the scripts, the tests, and the build and CI configuration — is licensed under the Apache License 2.0. See [`LICENSE`](./LICENSE).

[`NOTICE`](./NOTICE) gives the exact split, third-party attributions, and a suggested attribution line; [`CITATION.cff`](./CITATION.cff) gives a citation. The PPMI source documents this knowledge base links to are not covered by either license (see [Source Attribution](#source-attribution)). This project is independent of, and not endorsed by, PPMI or The Michael J. Fox Foundation.

Built on open standards with [LOKF](https://lokf.nolan-nichols.com).
