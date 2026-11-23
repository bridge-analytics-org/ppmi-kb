/** Colors for concept types in the graph explorer (PPMI ppmi-info.org colorway). */

/** Domain and core LOKF types keep these PPMI brand colors from graph to graph. */
export const TYPE_COLORS = {
  Study: '#04545e',
  Substudy: '#20b1a8',
  Protocol: '#0e69be',
  ProtocolAmendment: '#f7931e',
  Cohort: '#28a745',
  StudyDocument: '#da7908',
  AssessmentSchedule: '#419ff1',
  Explanation: '#17a2b8',
  Person: '#0e69be',
  Organization: '#04545e',
  Role: '#28a745',
  Document: '#da7908',
  Reference: '#20b1a8',
  Dataset: '#419ff1',
  Table: '#18867f',
  Metric: '#f7931e',
  Service: '#28a745',
  GlossaryTerm: '#0e69be',
  Playbook: '#da7908',
};

/** Colors for any additional types, in this order. */
export const PALETTE = [
  '#04545e', '#20b1a8', '#f7931e', '#0e69be', '#28a745', '#da7908', '#419ff1',
  '#18867f', '#17a2b8', '#c1558b', '#7f8c4f', '#d39e00',
];

/**
 * A distinct color for each of `types`, so no two types in one graph share
 * one: a mapped type keeps its own color, every other type takes the next
 * palette color not yet in use, and past the palette, hues spaced by the
 * golden angle.
 */
export function typeColors(types) {
  const colorOf = {};
  const used = new Set();
  for (const type of types) {
    const color = TYPE_COLORS[type];
    if (color && !used.has(color)) { colorOf[type] = color; used.add(color); }
  }
  const spare = PALETTE.filter((color) => !used.has(color));
  let extra = 0;
  for (const type of types) {
    if (colorOf[type]) continue;
    colorOf[type] = spare.shift() ?? `hsl(${Math.round((extra++ * 137.508) % 360)}, 55%, 52%)`;
  }
  return colorOf;
}
