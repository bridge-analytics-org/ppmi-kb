---
lokf_version: "0.2"
okf_version: "0.2"
base_iri: https://bridge-analytics-org.github.io/ppmi-kb/
context: https://lokf.nolan-nichols.com/lokf.context.jsonld
title: PPMI Study Knowledge Base
description: >-
  Comprehensive study-level knowledge base for the Parkinson's Progression Markers
  Initiative (PPMI), tracking master protocols, substudies, cohorts, and
  protocol amendments over time.
license: https://creativecommons.org/licenses/by/4.0/
---

# PPMI Study Knowledge Base

A structured, queryable [LOKF](https://lokf.nolan-nichols.com) knowledge base cataloging all study-level information for the **Parkinson's Progression Markers Initiative (PPMI)**. It models study governance, clinical substudies, participant cohorts, master protocols, and the longitudinal trajectory of protocol amendments over time.

Every concept in `knowledge/` is authored as human-readable Markdown with typed LinkML-backed YAML frontmatter. Together they project simultaneously into:
- An **Astro** documentation site with full-text search, Cytoscape graph explorer, and declarative views.
- An interactive **chronological timeline view** tracing protocol amendments and study milestones over time (`/temporal/evidence`).
- A queryable **RDF / JSON-LD knowledge graph** validating against LinkML and SHACL schemas (`schema/ppmi.yaml`).

# Concepts

## Studies & Platforms

* [PPMI Clinical Longitudinal Study](./studies/ppmi-clinical.md) - The central multi-center longitudinal clinical study (NCT01141023)
* [PPMI Online Platform](./studies/ppmi-online.md) - Web-based remote screening, recruitment, and survey platform

## Substudies

* [PPMI Digital Health Substudy](./substudies/digital-health.md) - Continuous wearable sensor monitoring (Verily StudyWatch) and mobile tasks
* [PPMI Post-Mortem Pathology Substudy](./substudies/pathology.md) - Brain and tissue donation substudy correlating ante-mortem biomarkers with autopsy findings
* [PPMI DaTscan SPECT Imaging Substudy](./substudies/spect-datscan.md) - Striatal dopamine transporter density quantification program

## Participant Cohorts

* [De Novo Parkinson's Disease Cohort](./cohorts/de-novo-pd.md) - Early untreated PD participants with dopamine transporter deficit
* [Prodromal Parkinson's Disease Cohort](./cohorts/prodromal.md) - REM sleep behavior disorder and severe hyposmia at-risk individuals
* [Healthy Control Cohort](./cohorts/healthy-control.md) - Age- and sex-matched controls with normal neurological and DaTscan baselines
* [SWEDD Cohort](./cohorts/swedd.md) - Scans Without Evidence of Dopaminergic Deficit comparative cohort
* [Genetic Cohort](./cohorts/genetic.md) - LRRK2, GBA, and SNCA pathogenic mutation carriers (manifesting and non-manifesting)

## Protocols & Regulatory Documents

* [PPMI Master Clinical Protocol](./protocols/ppmi-clinical-protocol.md) - Central protocol defining clinical visits, eligibility, and assessment cadence
* [PPMI Online Remote Protocol](./protocols/ppmi-online-protocol.md) - Protocol governing e-Consent, registry surveys, and mail-in biospecimen logistics

## Protocol Amendments Over Time

* [Protocol Amendment 1](./amendments/amendment-01.md) - Study optimization, DaTscan visual read criteria, and early washout clarifications (2010)
* [Protocol Amendment 5](./amendments/amendment-05.md) - Formal integration of LRRK2, GBA, and SNCA genetic cohorts and counseling protocols (2013)
* [Protocol Amendment 10](./amendments/amendment-10.md) - Expansion and standardization of prodromal RBD and olfactory screening criteria (2017)
* [Protocol Amendment 13](./amendments/amendment-13.md) - PPMI 2.0 Clinical Expansion: 4,000+ enrollment, alpha-synuclein SAA, skin biopsy, and digital health (2020)

## Governance & Operational Documents

* [PPMI Master Schedule of Activities (SOA)](./documents/schedule-of-activities.md) - Visit-by-visit assessment matrix across all study intervals
* [PPMI Manual of Operations (MOP)](./documents/manual-of-operations.md) - Operational handbook for clinical site staff, coordinators, and investigators
