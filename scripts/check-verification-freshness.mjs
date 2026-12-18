#!/usr/bin/env node
/**
 * Offline OKF v0.3 verification-freshness check for ppmi-kb.
 *
 * Ensures that every checked concept page under knowledge/ has:
 *   1. A valid `generated.at` ISO-8601 timestamp.
 *   2. At least one structured `sources:` entry with `resource`.
 *   3. At least one `verified:` entry `{ by, at }` whose timestamp is
 *      >= `generated.at` (and >= `revised.at` if present).
 *
 * With --changed-against it also catches a page that was edited without being
 * re-verified, even when `revised.at` was not bumped: a page whose content
 * differs from its copy on the base ref must carry a `verified:` entry newer
 * than every one that copy has. The comparison is between the two copies of
 * the page, not against any commit or merge time.
 *
 * Usage:
 *   node scripts/check-verification-freshness.mjs --all
 *   node scripts/check-verification-freshness.mjs --changed-against origin/main
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KB_DIR = path.join(ROOT, 'knowledge');

function walkConcepts(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walkConcepts(full));
    else if (full.endsWith('.md')) {
      const rel = path.relative(KB_DIR, full);
      if (rel !== 'index.md' && rel !== 'log.md') out.push(full);
    }
  }
  return out.sort();
}

function getChangedConcepts(baseRef) {
  const stdout = execFileSync(
    'git',
    ['diff', '--name-only', '--diff-filter=AMR', `${baseRef}...HEAD`, '--', 'knowledge/'],
    { cwd: ROOT, encoding: 'utf8' }
  );
  return stdout
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.endsWith('.md') && !/^knowledge\/(?:index|log)\.md$/.test(s))
    .map((s) => path.join(ROOT, s))
    .filter((p) => existsSync(p));
}

/**
 * For each concept page changed since the merge base with `baseRef` (keyed by
 * its absolute path), the text it had there. Pages added since are absent;
 * renamed pages map to the text under their old path.
 */
function getBaseTexts(baseRef) {
  const git = (args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const base = git(['merge-base', baseRef, 'HEAD']).trim();
  const out = new Map();
  const status = git(['diff', '--name-status', '-M', '--diff-filter=MR', base, 'HEAD', '--', 'knowledge/']);
  for (const line of status.split(/\r?\n/).filter(Boolean)) {
    const [, oldPath, newPath = oldPath] = line.split('\t');
    try {
      out.set(path.join(ROOT, newPath), git(['show', `${base}:${oldPath}`]));
    } catch {
      // No readable base copy: treat the page as new.
    }
  }
  return out;
}

function latestVerifiedMs(text) {
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const times = parseVerifiedTimestamps(fm).map((e) => parseTimeMs(e.at)).filter((ms) => ms !== null);
  return times.length ? Math.max(...times) : null;
}

function parseBlockTimestamp(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\n((?:  .+\\n?)+)`, 'm'));
  if (!m) return null;
  const atMatch = m[1].match(/^  at:\s*"?([^"\n]+?)"?\s*$/m);
  return atMatch ? atMatch[1].trim() : null;
}

function parseVerifiedTimestamps(fm) {
  const m = fm.match(/^verified:\n((?:  .+\n?)+)/m);
  if (!m) return [];
  const events = [];
  const blocks = m[1].split(/^  - /m).filter(Boolean);
  for (const b of blocks) {
    const by = b.match(/^\s*by:\s*"?([^"\n]+?)"?\s*$/m)?.[1]?.trim();
    const at = b.match(/^\s*at:\s*"?([^"\n]+?)"?\s*$/m)?.[1]?.trim();
    if (by && at) events.push({ by, at });
  }
  return events;
}

function hasStructuredSources(fm) {
  const m = fm.match(/^sources:\n((?:  .+\n?)+)/m);
  if (!m) return false;
  return /^\s*-?\s*resource:\s*\S+/m.test(m[1]);
}

function parseTimeMs(iso) {
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms;
}

const args = process.argv.slice(2);
let targets = [];
let baseTexts = new Map();
if (args.includes('--all') || args.length === 0) {
  targets = walkConcepts(KB_DIR);
} else {
  const idx = args.indexOf('--changed-against');
  if (idx === -1 || !args[idx + 1]) {
    console.error('Usage: check-verification-freshness.mjs [--all | --changed-against <git-ref>]');
    process.exit(2);
  }
  targets = getChangedConcepts(args[idx + 1]);
  baseTexts = getBaseTexts(args[idx + 1]);
  if (targets.length === 0) {
    console.log(`OK — no concept pages changed relative to ${args[idx + 1]}.`);
    process.exit(0);
  }
}

const failures = [];
for (const file of targets) {
  const rel = path.relative(ROOT, file);
  const txt = readFileSync(file, 'utf8');
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) {
    failures.push(`${rel}: missing YAML frontmatter`);
    continue;
  }
  const fm = m[1];
  const genAt = parseBlockTimestamp(fm, 'generated');
  const revAt = parseBlockTimestamp(fm, 'revised');
  const verEvents = parseVerifiedTimestamps(fm);

  if (!hasStructuredSources(fm)) {
    failures.push(`${rel}: missing structured sources[] with resource`);
  }
  if (!genAt || parseTimeMs(genAt) === null) {
    failures.push(`${rel}: missing or invalid generated.at timestamp`);
    continue;
  }
  const latestEditMs = Math.max(
    parseTimeMs(genAt),
    revAt && parseTimeMs(revAt) !== null ? parseTimeMs(revAt) : -Infinity
  );

  const currentVer = verEvents.filter((e) => {
    const ms = parseTimeMs(e.at);
    return ms !== null && ms >= latestEditMs;
  });
  const baseText = baseTexts.get(file);
  if (baseText !== undefined && baseText !== txt) {
    const before = latestVerifiedMs(baseText);
    const after = latestVerifiedMs(txt);
    if (before !== null && (after === null || after <= before)) {
      failures.push(
        `${rel}: edited since it was last verified (newest verified[] entry is still ${new Date(before).toISOString()}). ` +
        'Re-check the page against its sources and append a newer verified entry.'
      );
    }
  }
  if (currentVer.length === 0) {
    failures.push(
      `${rel}: no current verified[] entry with at >= latest edit (${revAt || genAt}). ` +
      'Re-verify against primary sources using .claude/skills/ppmi-page-standards and append a verified entry.'
    );
  }
}

if (failures.length > 0) {
  console.error(`FAILED: ${failures.length} verification-freshness issue(s):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(`OK — ${targets.length} concept page(s) have structured sources and current verification events.`);
