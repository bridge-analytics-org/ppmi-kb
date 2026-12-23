#!/usr/bin/env node
/**
 * Builds the review app for one page from a review packet (see SKILL.md and
 * packet.example.json), or prints the packet's evidence as Markdown for a
 * pull request description.
 *
 *   node .claude/skills/attest-human-review/review-app/build.mjs packet.json --out build/review/page.html
 *   node .claude/skills/attest-human-review/review-app/build.mjs packet.json --markdown
 *
 * No dependencies. The output HTML is self-contained and works offline.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLACEHOLDER = '<script type="application/json" id="packet">{"placeholder":true}</script>';
const KINDS = ['differs', 'conflict', 'sources'];
const TONES = ['supports', 'differs'];

/** Returns a list of problems with the packet; empty when it is usable. */
export function validatePacket(p) {
  const errors = [];
  const need = (ok, msg) => { if (!ok) errors.push(msg); };
  const str = (v) => typeof v === 'string' && v.trim() !== '';
  if (!p || typeof p !== 'object') return ['packet must be a JSON object'];
  need(p.page && str(p.page.title) && str(p.page.path), 'page.title and page.path are required');
  const sources = p.sources && typeof p.sources === 'object' ? p.sources : {};
  for (const [key, s] of Object.entries(sources)) {
    need(s && str(s.title), `sources.${key}.title is required`);
    need(s && str(s.url) && s.url.startsWith('https://'), `sources.${key}.url must be an https:// URL`);
  }
  const known = (key, at) => need(Object.hasOwn(sources, key), `${at}: unknown source "${key}"`);
  const ids = new Set();
  for (const [i, c] of (p.changes ?? []).entries()) {
    const at = `changes[${i}]`;
    need(str(c.id) && /^[a-z0-9-]+$/.test(c.id), `${at}.id must be lowercase letters, digits and hyphens`);
    need(!ids.has(c.id), `${at}.id "${c.id}" is used twice`);
    ids.add(c.id);
    need(KINDS.includes(c.kind), `${at}.kind must be one of ${KINDS.join(', ')}`);
    need(str(c.title), `${at}.title is required`);
    need(Array.isArray(c.page) && c.page.length > 0 && c.page.every(str), `${at}.page must quote the page's own text`);
    need(Array.isArray(c.evidence) && c.evidence.length > 0, `${at}.evidence needs at least one source quote`);
    for (const [j, e] of (c.evidence ?? []).entries()) {
      need(str(e.quote), `${at}.evidence[${j}].quote is required`);
      need(TONES.includes(e.tone), `${at}.evidence[${j}].tone must be one of ${TONES.join(', ')}`);
      known(e.source, `${at}.evidence[${j}]`);
    }
    for (const [j, d] of (c.edits ?? []).entries()) {
      need(str(d.field) && str(d.before) && str(d.after), `${at}.edits[${j}] needs field, before and after`);
    }
    const values = (c.options ?? []).map((o) => o.value);
    need(values.length >= 2, `${at}.options needs at least two choices, one of which changes nothing`);
    need(new Set(values).size === values.length, `${at}.options values must be unique`);
    need((c.options ?? []).every((o) => str(o.value) && str(o.label)), `${at}.options need value and label`);
    need((c.options ?? []).filter((o) => o.recommended).length <= 1, `${at}.options: at most one recommended`);
  }
  for (const [i, r] of (p.confirmed ?? []).entries()) {
    need(str(r.claim) && str(r.quote), `confirmed[${i}] needs claim and quote`);
    known(r.source, `confirmed[${i}]`);
  }
  for (const [i, r] of (p.uncited ?? []).entries()) {
    need(str(r.claim) && str(r.finding), `uncited[${i}] needs claim and finding`);
    for (const key of r.sources ?? []) known(key, `uncited[${i}]`);
  }
  return errors;
}

/** The template with the packet embedded as JSON that cannot close its script tag. */
export function renderHtml(packet, template = readFileSync(path.join(HERE, 'template.html'), 'utf8')) {
  if (!template.includes(PLACEHOLDER)) throw new Error('template.html has no packet placeholder');
  const json = JSON.stringify(packet).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return template.replace(PLACEHOLDER, () => `<script type="application/json" id="packet">${json}</script>`);
}

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');

/**
 * The packet's evidence as Markdown, for a pull request description.
 * `decisions` maps change ids to the chosen option value.
 */
export function renderMarkdown(packet, decisions = packet.decisions ?? {}) {
  const src = (key) => { const s = packet.sources[key]; return `[${s.title}](${s.url})`; };
  const out = ['## Evidence', ''];
  out.push(`Page: \`${packet.page.path}\`.${packet.checked_at ? ` Sources read on ${packet.checked_at}.` : ''} Each quote is copied from the linked document.`, '');
  for (const [i, c] of (packet.changes ?? []).entries()) {
    out.push(`### ${i + 1}. ${c.title}`, '');
    if (c.why) out.push(c.why, '');
    const chosen = (c.options ?? []).find((o) => o.value === decisions[c.id]);
    if (chosen) out.push(`**Reviewer's decision:** ${chosen.label}`, '');
    out.push(table(['Source', 'Where', 'Text', 'Reading'], c.evidence.map((e) => [src(e.source), e.loc, e.quote, (e.tone === 'supports' ? 'Supports the page' : 'Differs from the page') + (e.note ? `. ${e.note}` : '')])), '');
    if ((c.edits ?? []).length) out.push(table(['Field', 'Was', 'Proposed'], c.edits.map((d) => [d.field, d.before, d.after])), '');
  }
  if ((packet.confirmed ?? []).length) {
    out.push('### Claims the sources support', '', table(['Page says', 'Source', 'Where', 'Text'], packet.confirmed.map((r) => [r.claim, src(r.source), r.loc, r.quote])), '');
  }
  if ((packet.uncited ?? []).length) {
    out.push('### Claims the page cites no source for', '', table(['Page says', 'What was found', 'Where'], packet.uncited.map((r) => [r.claim, r.finding, [...(r.sources ?? []).map(src), r.loc].filter(Boolean).join(' · ')])), '');
  }
  return out.join('\n');
}

function main(argv) {
  const args = argv.slice(2);
  const outAt = args.indexOf('--out');
  const file = args.find((a, i) => !a.startsWith('--') && (outAt < 0 || i !== outAt + 1));
  if (!file) {
    console.error('usage: build.mjs <packet.json> (--out <file.html> | --markdown)');
    return 2;
  }
  const packet = JSON.parse(readFileSync(file, 'utf8'));
  const errors = validatePacket(packet);
  if (errors.length) {
    console.error(`FAILED: ${file} is not a valid review packet:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
    return 1;
  }
  if (args.includes('--markdown')) {
    process.stdout.write(renderMarkdown(packet));
    return 0;
  }
  const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : null;
  if (!out) {
    console.error('usage: build.mjs <packet.json> (--out <file.html> | --markdown)');
    return 2;
  }
  mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  writeFileSync(out, renderHtml(packet));
  console.log(`OK — wrote ${out} (${packet.changes?.length ?? 0} proposed change(s)). Open it in a browser for the reviewer.`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv));
}
