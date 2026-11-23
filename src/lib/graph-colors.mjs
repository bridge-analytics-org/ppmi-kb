/** Colors for concept types in the graph explorer (Bridge Analytics colorway). */

/** Domain and core LOKF types keep these brand colors from graph to graph. */
export const TYPE_COLORS = {
  CurationType: '#271e61',
  HierarchyLevel: '#0058a0',
  ProcessingLevel: '#007b91',
  Modality: '#00bfbc',
  DataStage: '#6bb8e8',
  ScientificCapability: '#3ea876',
  CurationProcess: '#e06c3a',
  Explanation: '#8c6fe6',
  Person: '#0058a0',
  Organization: '#271e61',
  Role: '#3ea876',
  Document: '#007b91',
  Reference: '#00bfbc',
  Dataset: '#6bb8e8',
  Table: '#007b91',
  Metric: '#8c6fe6',
  Service: '#3ea876',
  GlossaryTerm: '#0058a0',
  Playbook: '#e06c3a',
};

/** Colors for any additional types, in this order. */
export const PALETTE = [
  '#271e61', '#007b91', '#0058a0', '#00bfbc', '#6bb8e8', '#3ea876', '#8c6fe6',
  '#e06c3a', '#4bacc6', '#c1558b', '#7f8c4f', '#d2a53a',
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
