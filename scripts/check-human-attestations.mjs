#!/usr/bin/env node
/**
 * Binds human attestations to a GitHub identity.
 *
 * A `verified:` entry with `by: human:<github-handle>` raises a page's trust
 * tier to human-reviewed, so nobody may add one in another person's name. For
 * every concept page a pull request changes, each newly added `human:<handle>`
 * entry must name one of the logins in ATTESTERS: the pull request's author,
 * or a reviewer whose approval covers the commit being checked. The workflow
 * (.github/workflows/validate.yml) reads those logins from GitHub, which is
 * what makes the entry trustworthy; this script only compares.
 *
 * Usage:
 *   ATTESTERS="alice bob" node scripts/check-human-attestations.mjs --changed-against origin/main
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The `verified:` events of a page, as `{ by, at }`, from its full text. */
export function parseVerified(text) {
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
  if (!fm) return [];
  const m = `${fm}\n`.replace(/\r\n/g, '\n').match(/^verified:\n((?:  .+\n?)+)/m);
  if (!m) return [];
  const events = [];
  for (const block of m[1].split(/^  - /m).filter(Boolean)) {
    const by = block.match(/^\s*by:\s*["']?([^"'\n]+?)["']?\s*$/m)?.[1]?.trim();
    const at = block.match(/^\s*at:\s*["']?([^"'\n]+?)["']?\s*$/m)?.[1]?.trim();
    if (by) events.push({ by, at: at ?? '' });
  }
  return events;
}

/** The handle of a `human:<handle>` actor, lower-cased, or null for other actors. */
export function humanHandle(by) {
  const m = /^human:(.*)$/i.exec(by);
  return m ? m[1].trim().toLowerCase() : null;
}

/** Human attestations present in `headText` and absent from `baseText`. */
export function addedHumanAttestations(baseText, headText) {
  const key = (e) => `${e.by.toLowerCase()}|${e.at}`;
  const before = new Set(parseVerified(baseText ?? '').map(key));
  return parseVerified(headText)
    .filter((e) => humanHandle(e.by) !== null && !before.has(key(e)))
    .map((e) => ({ ...e, handle: humanHandle(e.by) }));
}

/** One message per added attestation whose handle is not an allowed login. */
export function findViolations(pages, attesters) {
  const allowed = new Set(attesters.map((a) => a.toLowerCase()));
  const violations = [];
  for (const { file, baseText, headText } of pages) {
    for (const e of addedHumanAttestations(baseText, headText)) {
      if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(e.handle)) {
        violations.push(`${file}: "${e.by}" is not a human:<github-handle> actor`);
      } else if (!allowed.has(e.handle)) {
        violations.push(
          `${file}: attestation by human:${e.handle} (${e.at}) was not added or approved by @${e.handle}`
        );
      }
    }
  }
  return violations;
}

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

function main() {
  const args = process.argv.slice(2);
  const idx = args.indexOf('--changed-against');
  if (idx === -1 || !args[idx + 1]) {
    console.error('Usage: ATTESTERS="<login> ..." check-human-attestations.mjs --changed-against <git-ref>');
    process.exit(2);
  }
  const base = git(['merge-base', args[idx + 1], 'HEAD']).trim();
  const attesters = (process.env.ATTESTERS ?? '').split(/[\s,]+/).filter(Boolean);

  // -M pairs a renamed page with its old path, so its existing attestations
  // are not counted as newly added.
  const pages = git(['diff', '--name-status', '-M', '--diff-filter=AMR', base, 'HEAD', '--', 'knowledge/'])
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.split('\t'))
    .map(([status, oldPath, newPath]) => ({ file: newPath ?? oldPath, basePath: status.startsWith('A') ? null : oldPath }))
    .filter(({ file }) => file.endsWith('.md') && existsSync(path.join(ROOT, file)))
    .map(({ file, basePath }) => ({
      file,
      // A new page has no base copy: every human attestation on it counts as added.
      baseText: basePath ? git(['show', `${base}:${basePath}`]) : null,
      headText: readFileSync(path.join(ROOT, file), 'utf8'),
    }));

  const added = pages.flatMap((p) => addedHumanAttestations(p.baseText, p.headText));
  const violations = findViolations(pages, attesters);
  if (violations.length > 0) {
    console.error(`FAILED: ${violations.length} human attestation(s) not bound to a GitHub identity:`);
    for (const v of violations) console.error(`  - ${v}`);
    console.error(
      `Allowed here: ${attesters.map((a) => `@${a}`).join(', ') || '(nobody)'}. ` +
      'The named person must author the pull request or approve its latest commit. ' +
      'See .claude/skills/attest-human-review/SKILL.md.'
    );
    process.exit(1);
  }
  console.log(`OK — ${added.length} new human attestation(s), each by the pull request author or an approving reviewer.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
