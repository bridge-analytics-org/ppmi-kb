---
lokf_version: "0.2"
okf_version: "0.2"
base_iri: https://bridge-analytics-org.github.io/ppmi-kb/
context: https://lokf.nolan-nichols.com/lokf.context.jsonld
title: PPMI Study Knowledge Base
description: >-
  Comprehensive study-level knowledge base for the Parkinson's Progression Markers
  Initiative (PPMI), tracking master protocols, program protocols, 25 substudies,
  cohorts, operational manuals, and the complete 2010–2026 protocol amendment
  timeline.
license: https://creativecommons.org/licenses/by/4.0/
---

# PPMI Study Knowledge Base

A structured, queryable [LOKF](https://lokf.nolan-nichols.com) knowledge base cataloging study-level information for the **Parkinson's Progression Markers Initiative (PPMI)**, grounded directly in official study documentation from [ppmi-info.org](https://www.ppmi-info.org/study-design/research-documents-and-sops).

Every concept in `knowledge/` is authored as human-readable Markdown with typed LinkML-backed YAML frontmatter (`schema/ppmi.yaml`) and projects into:
- An **Astro** documentation site with full-text search, Cytoscape graph explorer, and declarative views.
- An interactive **chronological timeline view** tracing protocol amendments and study milestones from 2010 to 2026 (`/temporal/evidence`).
- A queryable **RDF / JSON-LD knowledge graph** validated against LinkML and SHACL shapes.

# Concepts

## Studies & Program Platforms

* [PPMI Clinical Longitudinal Study](./studies/ppmi-clinical.md) — Central multi-center longitudinal study (NCT01141023; PPMI 1.0 & 2.0)
* [PPMI Online Study (PPMI 026)](./studies/ppmi-online.md) — Global web-based PROs and screening platform (target up to 500,000 participants)
* [PPMI Remote](./studies/ppmi-remote.md) — Remote scratch-and-sniff olfactory testing and saliva genetic screening (US & Canada)
* [PPMI FOUND](./studies/ppmi-found.md) — Follow-up of Persons with Neurodegenerative Diseases in PPMI
* [Path to Prevention (P2P 013) Platform Trial](./studies/path-to-prevention.md) — Multi-arm interventional prevention platform trial built on PPMI

## Participant Cohorts

* [De Novo Parkinson's Disease Cohort](./cohorts/de-novo-pd.md) — Early untreated PD participants with dopamine transporter deficit
* [Prodromal Parkinson's Disease Cohort](./cohorts/prodromal.md) — REM sleep behavior disorder, hyposmia, and genetic at-risk individuals
* [Healthy Control Cohort](./cohorts/healthy-control.md) — Age- and sex-matched controls with normal neurological and DaTscan baselines
* [SWEDD Cohort](./cohorts/swedd.md) — Scans Without Evidence of Dopaminergic Deficit comparative cohort
* [Genetic Cohort](./cohorts/genetic.md) — LRRK2, GBA, and SNCA pathogenic mutation carriers (manifesting and non-manifesting)

## Master & Program Protocols

* [PPMI 2.0 Clinical Protocol (Protocol 002)](./protocols/ppmi-clinical-protocol.md) — Current active master protocol (2020–present, AM4 v3.0 + Clarification Letters)
* [PPMI 1.0 Clinical Protocol (2010–2020)](./protocols/ppmi-1-0-clinical-protocol.md) — Foundational master protocol (Apr 2010 through Amendment 12, Jun 2017)
* [PPMI Online Protocol (PPMI 026)](./protocols/ppmi-online-protocol.md) — Protocol governing PPMI Online global PROs and assessments
* [PPMI Remote Data Collection Protocol](./protocols/ppmi-remote-protocol.md) — Protocol governing remote olfactory and genetic screening
* [FOUND in PPMI Protocol](./protocols/ppmi-found-protocol.md) — Protocol governing longitudinal remote follow-up and questionnaires
* [Path to Prevention (P2P 013) Master Protocol](./protocols/p2p-master-protocol.md) — Master protocol (V3 Amendment 2) for the P2P platform trial

## PPMI 2.0 (Protocol 002) Amendments (2020–2025)

* [PPMI 2.0 (Protocol 002) Amendment 1](./amendments/ppmi2-amendment-01.md) (2020-06-23) — First amendment to the PPMI 2.0 Clinical Protocol (002), refining enrollment workflows, clinical procedures, a
* [PPMI 2.0 (Protocol 002) Amendment 2 (PA2)](./amendments/ppmi2-amendment-02.md) (2021-02-01) — Protocol Amendment 2 (PA2) to PPMI Clinical Protocol (002), updating cohort eligibility, remote screening inte
* [PPMI 002 Clinical Protocol Amendment 3.2](./amendments/ppmi2-amendment-03-2.md) (2023-01-30) — Amendment 3.2 to PPMI Clinical Protocol (002), expanding deeply phenotyped cohort assessments and introducing 
* [PPMI 002 Clinical Protocol Amendment 4 (v3.0)](./amendments/ppmi2-amendment-04.md) (2024-07-23) — Amendment 4 (v3.0) to PPMI Clinical Protocol (002), updating longitudinal visit matrices (Year 0–5, Year 6+, a
* [PPMI 002 AM4 Protocol Clarification Letters](./amendments/ppmi2-am4-clarifications.md) (2025-12-23) — Official Protocol Clarification Letters issued December 23, 2025 accompanying PPMI Clinical Protocol 002 Versi

## PPMI 1.0 Protocol Amendments (2010–2017)

* [PPMI 1.0 Protocol Amendment 1](./amendments/ppmi1-amendment-01.md) (2010-09-30) — Addition of whole blood sample; Certificate of Confidentiality included; PD and HC consents updated (version 9
* [PPMI 1.0 Protocol Amendment 2](./amendments/ppmi1-amendment-02.md) (2011-05-19) — Changed the criterion for women from 1 item into 2 criteria for clarity.; Added examples of MAO‐B meds; Clarif
* [PPMI 1.0 Protocol Amendment 3](./amendments/ppmi1-amendment-03.md) (2011-07-15) — Schedule of Activities; Table for SWEDD subjects added; Study Background and Rationale
* [PPMI 1.0 Protocol Amendment 4](./amendments/ppmi1-amendment-04.md) (2012-03-30) — March 30, 2012; Version 5.1; Schedule of Activities; Tables for PD, Control and SWEDD updating according to pr
* [PPMI 1.0 Protocol Amendment 5](./amendments/ppmi1-amendment-05.md) (2012-11-27) — November 27, 2012; Version 6.0; PPMI Olfactory and RBD Cores added; Schedule of Activities
* [PPMI 1.0 Protocol Amendment 6](./amendments/ppmi1-amendment-06.md) (2013-05-29) — May 29, 2013; Version 7.0; PPMI Genetics Coordination Core is added; Schedule of Activities
* [PPMI 1.0 Protocol Amendment 7](./amendments/ppmi1-amendment-07.md) (2013-10-15) — October 15, 2013; Version 8.0; Protocol Synopsis –corrections and clarifications to subject characteristics an
* [PPMI 1.0 Protocol Amendment 8](./amendments/ppmi1-amendment-08.md) (2014-05-12) — Administrative, editorial changes; pp 2-3 updated contacts; pp 9-14 Protocol Synopsis – corrections and clarif
* [PPMI 1.0 Protocol Amendment 9](./amendments/ppmi1-amendment-09.md) (2014-11-01) — Administrative, editorial changes; pp 2-3 updated contacts for Biorepository Core; pp 9-14 Protocol Synopsis –
* [PPMI 1.0 Protocol Amendment 10](./amendments/ppmi1-amendment-10.md) (2015-10-05) — Extended study period for PD and healthy control (HC) subjects through 8 years; Removed references to addition
* [PPMI 1.0 Protocol Amendment 11](./amendments/ppmi1-amendment-11.md) (2016-04-01) — Addition of new objectives/procedures; Collection of peripheral blood mononuclear cells (PBMC) from blood samp
* [PPMI 1.0 Protocol Amendment 12](./amendments/ppmi1-amendment-12.md) (2017-06-01) — Planned Date of Trial extended to Sept. 30, 2020 (page 1); Unaffected Genetic Cohort inclusion criteria‐ age o

## Substudies (25)

* [PPMI Early Imaging Substudy ([18F] AV-133 and DaTscan)](./substudies/early-imaging.md) — Status: Complete
* [PPMI Tau PET Imaging Substudy](./substudies/tau-pet-imaging.md) — Status: Completed
* [PPMI 009 Gait Substudy (Mobility and Gait Markers / LEAP)](./substudies/gait.md) — Status: Recruiting
* [PPMI 010 Whole Blood T Cells Substudy](./substudies/whole-blood-t-cells.md) — Status: Completed
* [PPMI SV2A PET Imaging Substudy ([18F]SynVesT-1)](./substudies/sv2a-pet-imaging.md) — Status: Completed
* [PPMI 015 AV-133 Prodromal Imaging Substudy](./substudies/av133-prodromal-imaging.md) — Status: Recruiting
* [PPMI 021 [18F] C05-05 PET Imaging Substudy](./substudies/c05-05-pet-imaging.md) — Status: Completed
* [PPMI 019 DPA-714 TSPO PET Imaging Substudy](./substudies/dpa-714-pet-imaging.md) — Status: Recruiting
* [PPMI 029 NX PI-2620 Tau Imaging Substudy](./substudies/nx-pi2620-tau-imaging.md) — Status: Recruiting
* [PPMI 022 Randomized Disclosure Assessment (RaD-PD)](./substudies/rad-pd-disclosure.md) — Status: Active, not recruiting
* [PPMI 030 Dual PET AV-133 in Prodromal PD Substudy](./substudies/dual-pet-av133-prodromal.md) — Status: Recruiting
* [PPMI 027 LITE Substudy](./substudies/lite-substudy.md) — Status: Recruiting
* [PPMI 020 Mapping Meaningful Symptoms Substudy](./substudies/mapping-symptoms.md) — Status: Active, not recruiting
* [PPMI 018 Cognitive Activities Substudy](./substudies/cognitive-activities.md) — Status: Recruiting
* [PPMI 023 Syn-One Skin Biopsy Pilot Substudy](./substudies/synone-pilot.md) — Status: Closed
* [PPMI 033 Dual PET AV-133 in PD Substudy](./substudies/dual-pet-av133-pd.md) — Status: Recruiting
* [PPMI 028 Early Intervention Survey Substudy](./substudies/early-intervention-survey.md) — Status: Closed
* [PPMI 006 Digital Health Substudy](./substudies/digital-health.md) — Status: Active
* [PPMI 034 Dual PET DPA-714 Imaging Substudy](./substudies/dual-pet-dpa714.md) — Status: Active, recruiting
* [PPMI 032 [18F]FD4 Alpha-Synuclein PET Substudy](./substudies/fd4-tracer-pet.md) — Status: Active, recruiting
* [PPMI 039 Personal Profile Substudy](./substudies/personal-profile.md) — Status: Active
* [PPMI 037 [18F]MNI1008 PET Imaging Substudy](./substudies/mni1008-pet-imaging.md) — Status: Active
* [PPMI 035 [18F]MODAG-009 PET Imaging Substudy](./substudies/modag009-pet-imaging.md) — Status: Active
* [PPMI Post-Mortem Pathology Substudy](./substudies/pathology.md) — Status: Active
* [PPMI DaTscan SPECT Imaging Substudy](./substudies/spect-datscan.md) — Status: Active

## Governance & Operational Documents

* [PPMI 002 Schedules of Activities (SOA)](./documents/schedule-of-activities.md) — SOA (AM4, Sep–Nov 2024)
* [PPMI Clinical Study Operations Manual](./documents/manual-of-operations.md) — MOP (v10.0, Feb 24, 2026)
* [PPMI Biologics Manual](./documents/biologics-manual.md) — Biospecimen SOP (August 2026)
* [PPMI Biospecimen Processing Maps Manual](./documents/specimen-processing-maps.md) — Biospecimen SOP (v1.0 + 16 archived specimen maps)
* [PPMI PathCore Operations Manual](./documents/pathology-manual.md) — Pathology SOP (Dec 12, 2022)
* [PPMI Genetics Operations Manual](./documents/genetics-manual.md) — Genetics SOP (Mar 18, 2022)
* [PPMI Cell Lines MOP & Biospecimen Processing Maps](./documents/cell-lines-mop.md) — Biospecimen SOP (Current + Archive)
* [PPMI 002 MRI Imaging Procedure Manual](./documents/mri-imaging-manual.md) — Imaging SOP (Final v1.0, Jan 22, 2025)
* [PPMI 002/004 SPECT Imaging Procedure Manual](./documents/spect-imaging-manual.md) — Imaging SOP (Final v1.0, Jan 22, 2025)
* [PPMI Data, Biospecimen & Publication Policies (Overview)](./documents/use-agreements-and-policies.md) — Governance Policy Suite
* [PPMI Data Use Agreement](./documents/data-use-agreement.md) — Governance Policy (Version 5.0, Apr 2026 — includes AI tool restrictions)
* [PPMI Biospecimen Use Agreement](./documents/biospecimen-use-agreement.md) — Governance Policy (Revised Sep 2020 + 2010–2019 archives)
* [PPMI Cell Line Use Agreement](./documents/cell-lines-use-agreement.md) — Governance Policy (Sep 2020 + 2016–2018 archives)
* [PPMI Publication Policy](./documents/publication-policy.md) — Governance Policy (Sep 2024 + 2017–2019 archives)
