/**
 * Temporal timeline view configuration for PPMI protocols and amendments over time.
 * The builder groups dated concepts by parent protocol or study and renders
 * an interactive chronological timeline view at /temporal/evidence.
 */
export const temporalConfig = {
  enabled: true,
  dateFields: [
    { path: 'effective_date', label: 'Effective date' },
    { path: 'approval_date', label: 'IRB Approval date' },
    { path: 'release_date', label: 'Release date' },
    { path: 'start_date', label: 'Start date' },
    { path: 'created', label: 'Creation date' },
  ],
  groupRelations: [
    { relation: 'amendmentOf', recordRole: 'source', label: 'Protocol' },
    { relation: 'appliesToStudy', recordRole: 'source', label: 'Study' },
    { relation: 'appliesToSubstudy', recordRole: 'source', label: 'Substudy' },
    { relation: 'about', recordRole: 'source', label: 'About' },
    { relation: 'isPartOf', recordRole: 'source', label: 'Part of' },
    { relation: 'hasPart', recordRole: 'target', label: 'Has part' },
  ],
  recordTypes: ['ProtocolAmendment', 'Protocol', 'StudyDocument', 'Substudy'],
  groupTypes: ['Protocol', 'Study', 'Substudy'],
  minimumRecords: 1,
};
