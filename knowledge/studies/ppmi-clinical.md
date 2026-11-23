---
id: https://bridge-analytics-org.github.io/ppmi-kb/studies/ppmi-clinical
type: Study
title: PPMI Clinical Longitudinal Study
description: >-
  The core observational, multi-center longitudinal study of the Parkinson's
  Progression Markers Initiative (PPMI), evaluating clinical features, imaging,
  and biospecimen markers from early untreated Parkinson's disease and at-risk
  prodromal cohorts.
phase: PPMI Longitudinal
start_date: "2010-06-01"
sponsor: The Michael J. Fox Foundation for Parkinson's Research
clinicaltrials_gov_id: NCT01141023
hasProtocol:
  - https://bridge-analytics-org.github.io/ppmi-kb/protocols/ppmi-clinical-protocol
hasSubstudy:
  - https://bridge-analytics-org.github.io/ppmi-kb/substudies/digital-health
  - https://bridge-analytics-org.github.io/ppmi-kb/substudies/pathology
  - https://bridge-analytics-org.github.io/ppmi-kb/substudies/spect-datscan
hasCohort:
  - https://bridge-analytics-org.github.io/ppmi-kb/cohorts/de-novo-pd
  - https://bridge-analytics-org.github.io/ppmi-kb/cohorts/prodromal
  - https://bridge-analytics-org.github.io/ppmi-kb/cohorts/healthy-control
  - https://bridge-analytics-org.github.io/ppmi-kb/cohorts/swedd
  - https://bridge-analytics-org.github.io/ppmi-kb/cohorts/genetic
status: stable
---

# PPMI Clinical Longitudinal Study

The **Parkinson's Progression Markers Initiative (PPMI)** is an international, observational study designed to identify comprehensive biological and clinical markers of Parkinson's disease (PD) progression. Led by The Michael J. Fox Foundation for Parkinson's Research (MJFF), PPMI serves as the neurodegenerative field's landmark deep-phenotyping resource.

```mermaid
graph TD
  PPMI["PPMI Clinical Longitudinal Study (NCT01141023)"]
  Prot["PPMI Clinical Protocol"]
  Cohorts["Cohorts (De Novo PD, Prodromal, HC, SWEDD, Genetic)"]
  Substudies["Substudies (Digital Health, Pathology, DaTscan)"]

  PPMI --> Prot
  PPMI --> Cohorts
  PPMI --> Substudies
```

## Scientific Objectives

1. Identify clinical, imaging, genetic, and biofluid markers of Parkinson's disease progression.
2. Establish standardized protocols for biomarker collection, biospecimen handling, and data sharing across global academic and clinical research sites.
3. Accelerate therapeutic development by defining clinical endpoints and biomarker enrichment strategies for disease-modifying clinical trials.

## Governance & Infrastructure

- **Sponsor & Core Leadership**: The Michael J. Fox Foundation for Parkinson's Research.
- **Principal Investigators**: Kenneth Marek, MD (Institute for Neurodegenerative Disorders).
- **Core Facilities**: Clinical Core, Imaging Core, Biofluid Core, Genetics Core, Statistics Core, and Digital Health Core.
- **Data Sharing**: Open-access data and specimen sharing to qualified researchers worldwide.
