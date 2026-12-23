import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { renderHtml, renderMarkdown, validatePacket } from '../.claude/skills/attest-human-review/review-app/build.mjs';

const example = () => JSON.parse(readFileSync(new URL('../.claude/skills/attest-human-review/review-app/packet.example.json', import.meta.url), 'utf8'));

test('the example review packet is valid', () => {
  assert.deepEqual(validatePacket(example()), []);
});

test('validatePacket rejects unknown sources, non-https links and one-option changes', () => {
  const p = example();
  p.changes[0].evidence[0].source = 'nope';
  p.sources.reg2.url = 'http://example.org/x';
  p.changes[1].options = [{ value: 'approve', label: 'Approve' }];
  const errors = validatePacket(p).join('\n');
  assert.match(errors, /unknown source "nope"/);
  assert.match(errors, /sources\.reg2\.url must be an https/);
  assert.match(errors, /at least two choices/);
});

test('renderHtml embeds the packet so that source text cannot close the script tag', () => {
  const p = example();
  p.changes[0].evidence[0].quote = '</script><script>alert(1)</script>';
  const html = renderHtml(p);
  const embedded = html.match(/<script type="application\/json" id="packet">(.*?)<\/script>/s)[1];
  assert.ok(!embedded.includes('<'), 'embedded JSON must not contain a raw "<"');
  assert.deepEqual(JSON.parse(embedded), p);
  assert.ok(!html.includes('{"placeholder":true}'));
});

test('renderMarkdown lists each change with its sources and the recorded decision', () => {
  const p = example();
  p.changes[0].evidence[0].quote = 'a | b';
  const md = renderMarkdown(p, { registration: 'approve' });
  assert.match(md, /### 1\. One trial number is used for both PPMI 1\.0 and PPMI 2\.0/);
  assert.match(md, /\*\*Reviewer's decision:\*\* Approve this change/);
  assert.match(md, /\[ClinicalTrials\.gov NCT01141023\]\(https:\/\/clinicaltrials\.gov\/study\/NCT01141023\)/);
  assert.match(md, /a \\\| b/);
  assert.match(md, /### Claims the page cites no source for/);
});
