import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../scripts/check-verification-freshness.mjs');

const page = ({ body = 'Original prose.', verified = ['2026-12-15T23:40:00Z'], revised = null } = {}) => `---
id: https://example.org/kb/cohorts/x
generated:
  by: some-agent/1.0
  at: 2026-12-15T19:45:00Z
${revised ? `revised:\n  by: some-agent/1.0\n  at: ${revised}\n` : ''}verified:
${verified.map((at) => `  - by: some-agent/1.0\n    at: ${at}`).join('\n')}
sources:
  - resource: "https://example.org/doc.pdf"
---

# X

${body}
`;

// A throwaway repository holding a copy of the script (it resolves the bundle
// relative to its own location), with one verified page committed on `main`.
function repoWithPage(t) {
  const dir = mkdtempSync(path.join(tmpdir(), 'freshness-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', ...args], { cwd: dir });
  mkdirSync(path.join(dir, 'scripts'));
  mkdirSync(path.join(dir, 'knowledge/cohorts'), { recursive: true });
  copyFileSync(SCRIPT, path.join(dir, 'scripts/check-verification-freshness.mjs'));
  const file = path.join(dir, 'knowledge/cohorts/x.md');
  writeFileSync(file, page());
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-q', '-m', 'base');
  git('checkout', '-q', '-b', 'edit');
  const check = (text) => {
    writeFileSync(file, text);
    git('commit', '-q', '-am', 'edit');
    return spawnSync('node', ['scripts/check-verification-freshness.mjs', '--changed-against', 'main'], { cwd: dir, encoding: 'utf8' });
  };
  return { check };
}

test('an edited page with no newer verified entry fails, even if revised.at was not bumped', (t) => {
  const r = repoWithPage(t).check(page({ body: 'Changed prose.' }));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /edited since it was last verified/);
});

test('an edited page with a newer verified entry passes', (t) => {
  const r = repoWithPage(t).check(page({
    body: 'Changed prose.',
    revised: '2026-12-18T10:00:00Z',
    verified: ['2026-12-15T23:40:00Z', '2026-12-18T10:05:00Z'],
  }));
  assert.equal(r.status, 0, r.stderr);
});

test('appending an attestation without touching the prose passes', (t) => {
  const r = repoWithPage(t).check(page({ verified: ['2026-12-15T23:40:00Z', '2026-12-18T10:05:00Z'] }));
  assert.equal(r.status, 0, r.stderr);
});

test('re-dating the existing entry backwards does not count as re-verifying', (t) => {
  const r = repoWithPage(t).check(page({ body: 'Changed prose.', verified: ['2026-12-15T20:00:00Z'] }));
  assert.equal(r.status, 1);
});
