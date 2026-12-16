import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KB_DIR = path.join(ROOT, 'knowledge');
const DIST_DIR = path.join(ROOT, 'dist');

function walkFiles(dir, ext) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walkFiles(full, ext));
    else if (!ext || full.endsWith(ext)) out.push(full);
  }
  return out.sort();
}

const ALL_KB_MD = walkFiles(KB_DIR, '.md');
const CONCEPT_MD = ALL_KB_MD.filter((f) => {
  const rel = path.relative(KB_DIR, f);
  return rel !== 'index.md' && rel !== 'log.md';
});

function splitFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return null;
  return { fm: m[1], body: m[2] };
}

test('no binary or non-printable control bytes in Markdown files', () => {
  const offenders = [];
  for (const file of [...ALL_KB_MD, path.join(ROOT, 'README.md')]) {
    const buf = readFileSync(file);
    for (let i = 0; i < buf.length; i++) {
      const b = buf[i];
      if (b < 32 && b !== 9 && b !== 10 && b !== 13) {
        offenders.push(`${path.relative(ROOT, file)} (byte 0x${b.toString(16)} at offset ${i})`);
        break;
      }
    }
  }
  assert.deepEqual(offenders, [], `Found control bytes in: ${offenders.join(', ')}`);
});

test('every concept has valid frontmatter fences and required core metadata', () => {
  const errors = [];
  for (const file of CONCEPT_MD) {
    const rel = path.relative(ROOT, file);
    const parsed = splitFrontmatter(readFileSync(file, 'utf8'));
    if (!parsed) {
      errors.push(`${rel}: missing or malformed --- frontmatter fences`);
      continue;
    }
    for (const key of ['id', 'type', 'title', 'description', 'status']) {
      if (!new RegExp(`^${key}:`, 'm').test(parsed.fm)) {
        errors.push(`${rel}: missing required frontmatter key "${key}"`);
      }
    }
  }
  assert.deepEqual(errors, [], errors.join('\n'));
});

test('every concept traces directly to at least one primary-source URL', () => {
  const missing = [];
  const sourceUrlRe = /https?:\/\/(?:www\.)?(?:ppmi-info\.org|clinicaltrials\.gov|dx\.doi\.org|doi\.org|michaeljfox\.org)[^\s)"<>]+/i;
  for (const file of CONCEPT_MD) {
    const txt = readFileSync(file, 'utf8');
    if (!sourceUrlRe.test(txt)) {
      missing.push(path.relative(ROOT, file));
    }
  }
  assert.deepEqual(missing, [], `Concepts missing direct primary-source URL: ${missing.join(', ')}`);
});

test('no unescaped parentheses inside Markdown link URLs', () => {
  const broken = [];
  const mdFiles = [...ALL_KB_MD, path.join(ROOT, 'README.md')];
  for (const file of mdFiles) {
    const txt = readFileSync(file, 'utf8');
    // Detect URLs containing literal '(' inside a markdown link target
    for (const m of txt.matchAll(/\]\((https?:\/\/[^\s)]*\([^\s)]*)/g)) {
      broken.push(`${path.relative(ROOT, file)} -> ${m[1]}`);
    }
  }
  assert.deepEqual(broken, [], `Unescaped parentheses in Markdown URLs (use %28/%29):\n${broken.join('\n')}`);
});

test('all relative Markdown links resolve to existing files', () => {
  const broken = [];
  const mdFiles = [...ALL_KB_MD, path.join(ROOT, 'README.md')];
  for (const file of mdFiles) {
    const txt = readFileSync(file, 'utf8');
    for (const m of txt.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const target = m[1];
      if (/^(?:https?:\/\/|mailto:|#)/.test(target)) continue;
      const cleanPath = target.split('#')[0].split('?')[0];
      if (!cleanPath) continue;
      const resolved = path.resolve(path.dirname(file), cleanPath);
      if (!existsSync(resolved)) {
        broken.push(`${path.relative(ROOT, file)} -> ${target}`);
      }
    }
  }
  assert.deepEqual(broken, [], `Broken relative Markdown links:\n${broken.join('\n')}`);
});

test('no truncated Markdown list bullets ending in dangling conjunctions/prepositions', () => {
  const truncated = [];
  const danglingRe = /\b(?:and|or|to|of|for|the|with|in|from|as|by|on|at)\s*$/i;
  for (const file of ALL_KB_MD) {
    const parsed = splitFrontmatter(readFileSync(file, 'utf8'));
    const body = parsed ? parsed.body : readFileSync(file, 'utf8');
    for (const line of body.split(/\r?\n/)) {
      const s = line.trim();
      if (s.startsWith('- ') && s.length > 25 && danglingRe.test(s)) {
        truncated.push(`${path.relative(ROOT, file)} -> ${s}`);
      }
    }
  }
  assert.deepEqual(truncated, [], `Potentially truncated bullets:\n${truncated.join('\n')}`);
});

test('protocols, amendments, and study documents have valid ISO dates and symmetric supersession', () => {
  const dateRe = /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/;
  const errors = [];
  const byId = new Map();

  for (const file of CONCEPT_MD) {
    const rel = path.relative(ROOT, file);
    const parsed = splitFrontmatter(readFileSync(file, 'utf8'));
    if (!parsed) continue;
    const { fm } = parsed;
    const id = fm.match(/^id:\s*(\S+)/m)?.[1];
    const type = fm.match(/^type:\s*(\S+)/m)?.[1];
    if (id) byId.set(id, { rel, fm });

    if (['Protocol', 'ProtocolAmendment', 'StudyDocument'].includes(type)) {
      const dateMatch = fm.match(/^(?:effective_date|release_date|approval_date|start_date):\s*"?([^"\n]+)"?/m);
      if (!dateMatch) {
        errors.push(`${rel} (${type}): missing ISO date slot`);
      } else if (!dateRe.test(dateMatch[1].trim())) {
        errors.push(`${rel} (${type}): invalid date "${dateMatch[1].trim()}"`);
      }
    }
  }

  for (const [id, { rel, fm }] of byId.entries()) {
    const supBlock = fm.match(/^supersedes:\n((?:  - .+\n?)+)/m)?.[1] ?? '';
    for (const m of supBlock.matchAll(/  - (\S+)/g)) {
      const targetId = m[1];
      if (targetId === id) errors.push(`${rel}: self-supersedes`);
      if (!byId.has(targetId)) errors.push(`${rel}: supersedes unknown IRI ${targetId}`);
    }
  }
  assert.deepEqual(errors, [], errors.join('\n'));
});

test('no internal links, other org repo URLs, or local workstation paths leak into public content', () => {
  const leakRe = /fibery\.io|bridge-analytics-org\/(?!ppmi-kb(?![a-z0-9._-]))[a-z0-9._-]+|\/(?:Users|home)\/[a-z0-9._-]+\//i;
  const leaks = [];
  const files = [
    ...ALL_KB_MD,
    path.join(ROOT, 'README.md'),
    ...walkFiles(path.join(ROOT, 'src'), '.astro'),
    ...walkFiles(path.join(ROOT, 'src'), '.ts'),
    ...walkFiles(path.join(ROOT, 'src'), '.mjs'),
  ];
  for (const file of files) {
    const txt = readFileSync(file, 'utf8');
    if (leakRe.test(txt)) {
      leaks.push(path.relative(ROOT, file));
    }
  }
  assert.deepEqual(leaks, [], `Private or local-path references found in: ${leaks.join(', ')}`);
});

test('all internal links and assets in built dist/ HTML pages resolve', (t) => {
  if (!existsSync(DIST_DIR)) {
    t.skip('dist/ not present; run npm run build before testing built HTML');
    return;
  }
  const htmlFiles = walkFiles(DIST_DIR, '.html');
  assert.ok(htmlFiles.length > 0, 'dist/ should contain built HTML pages');

  const broken = [];
  for (const hf of htmlFiles) {
    const html = readFileSync(hf, 'utf8');
    for (const m of html.matchAll(/<(?:a|link)\b[^>]*\bhref="([^"]+)"|<(?:img|script)\b[^>]*\bsrc="([^"]+)"/gi)) {
      const href = m[1] || m[2];
      if (!href || /^(?:https?:\/\/|mailto:|javascript:|data:|#)/.test(href)) continue;
      const clean = href.split('#')[0].split('?')[0];
      if (!clean) continue;
      const cand = clean.startsWith('/')
        ? path.join(DIST_DIR, clean.replace(/^\/+/, ''))
        : path.resolve(path.dirname(hf), clean);
      const ok = existsSync(cand) || existsSync(path.join(cand, 'index.html')) || existsSync(`${cand}.html`);
      if (!ok) {
        broken.push(`${path.relative(DIST_DIR, hf)} -> ${href}`);
      }
    }
  }
  assert.deepEqual(broken, [], `Broken internal links/assets in dist/:\n${broken.slice(0, 25).join('\n')}`);
});
