import assert from 'node:assert/strict';
import test from 'node:test';
import { addedHumanAttestations, findViolations, parseVerified } from '../scripts/check-human-attestations.mjs';

const page = (verified) => `---
id: https://example.org/kb/x
generated:
  by: some-agent/1.0
  at: 2026-12-15T19:45:00Z
verified:
${verified.map(([by, at]) => `  - by: ${by}\n    at: ${at}`).join('\n')}
sources:
  - resource: "https://example.org/doc.pdf"
---

# X
`;

const machine = ['some-agent/1.0', '2026-12-15T23:40:00Z'];
const alice = ['human:alice', '2026-12-18T10:00:00Z'];

test('parseVerified reads every verified event and ignores other blocks', () => {
  assert.deepEqual(parseVerified(page([machine, alice])), [
    { by: 'some-agent/1.0', at: '2026-12-15T23:40:00Z' },
    { by: 'human:alice', at: '2026-12-18T10:00:00Z' },
  ]);
  assert.deepEqual(parseVerified('# no frontmatter'), []);
});

test('only human attestations that are new relative to the base are reported', () => {
  assert.deepEqual(addedHumanAttestations(page([machine]), page([machine])), []);
  assert.deepEqual(addedHumanAttestations(page([machine, alice]), page([machine, alice])), []);
  const added = addedHumanAttestations(page([machine]), page([machine, alice]));
  assert.equal(added.length, 1);
  assert.equal(added[0].handle, 'alice');
  // A page with no base version (new file): every human entry is new.
  assert.equal(addedHumanAttestations(null, page([alice])).length, 1);
});

test('an attestation passes only when its handle is an allowed login', () => {
  const pages = [{ file: 'knowledge/x.md', baseText: page([machine]), headText: page([machine, alice]) }];
  assert.deepEqual(findViolations(pages, ['Alice']), []);
  assert.equal(findViolations(pages, ['bob']).length, 1);
  assert.equal(findViolations(pages, []).length, 1);
});

test('a re-dated attestation in an existing name is treated as new', () => {
  const redated = ['human:alice', '2026-12-19T10:00:00Z'];
  const pages = [{ file: 'knowledge/x.md', baseText: page([alice]), headText: page([alice, redated]) }];
  assert.equal(findViolations(pages, ['bob']).length, 1);
});

test('a human actor that is not a GitHub handle is rejected', () => {
  const pages = [{ file: 'knowledge/x.md', baseText: null, headText: page([['human:Alice Smith', '2026-12-18T10:00:00Z']]) }];
  assert.match(findViolations(pages, ['alice'])[0], /not a human:<github-handle>/);
});

test('a renamed page keeps its existing human attestations', async () => {
  const { execFileSync, spawnSync } = await import('node:child_process');
  const { cpSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');

  const script = fileURLToPath(new URL('../scripts/check-human-attestations.mjs', import.meta.url));
  const repo = mkdtempSync(path.join(tmpdir(), 'attest-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', ...args], { cwd: repo });
  const check = () =>
    spawnSync('node', ['scripts/check-human-attestations.mjs', '--changed-against', 'main'], {
      cwd: repo,
      env: { ...process.env, ATTESTERS: 'bob' },
      encoding: 'utf8',
    });
  try {
    mkdirSync(path.join(repo, 'scripts'));
    mkdirSync(path.join(repo, 'knowledge'));
    cpSync(script, path.join(repo, 'scripts/check-human-attestations.mjs'));
    writeFileSync(path.join(repo, 'knowledge/a.md'), page([machine, alice]));
    git('init', '-q', '-b', 'main');
    git('add', '.');
    git('commit', '-q', '-m', 'base');
    git('checkout', '-q', '-b', 'rename');
    renameSync(path.join(repo, 'knowledge/a.md'), path.join(repo, 'knowledge/b.md'));
    git('add', '-A');
    git('commit', '-q', '-m', 'rename');
    assert.equal(check().status, 0, 'a pure rename adds no attestation');

    writeFileSync(path.join(repo, 'knowledge/b.md'), page([machine, alice, ['human:carol', '2026-12-19T10:00:00Z']]));
    git('commit', '-q', '-am', 'attest');
    const result = check();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /human:carol/);
    assert.doesNotMatch(result.stderr, /human:alice/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
