#!/usr/bin/env node
/**
 * Live external URL checker for PR CI in ppmi-kb.
 * Verifies that every external http(s) link in knowledge/**\/*.md and README.md
 * returns HTTP < 400. Links explicitly annotated with `*(upstream 404)*` on the
 * same line are skipped so documented broken upstream URLs don't fail CI, while
 * any newly broken link fails immediately.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_PREFIXES = [
  'https://bridge-analytics-org.github.io/ppmi-kb/',
  'https://lokf.nolan-nichols.com/',
  'https://creativecommons.org/',
  'https://w3id.org/',
  'http://schema.org/',
  'http://purl.org/',
  'http://www.w3.org/',
];

function walkMd(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walkMd(full));
    else if (full.endsWith('.md')) out.push(full);
  }
  return out;
}

const files = [...walkMd(path.join(ROOT, 'knowledge')), path.join(ROOT, 'README.md')];
const urlMap = new Map();
let skippedUpstream404 = 0;

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const isAnnotated404 = /\*\(upstream 404\)\*/i.test(line);
    for (const m of line.matchAll(/https?:\/\/[^\s)"<>`]+/g)) {
      const url = m[0].replace(/[.,;:]+$/, '');
      if (SKIP_PREFIXES.some((p) => url.startsWith(p))) continue;
      if (isAnnotated404) {
        skippedUpstream404++;
        continue;
      }
      if (!urlMap.has(url)) urlMap.set(url, []);
      urlMap.get(url).push(rel);
    }
  }
}

const urls = [...urlMap.keys()].sort();
console.log(`Checking ${urls.length} unique external URLs (${skippedUpstream404} annotated upstream-404 skipped)...`);

async function checkUrl(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, {
        method,
        redirect: 'follow',
        headers: { 'User-Agent': 'Mozilla/5.0 (ppmi-kb-link-checker)' },
        signal: AbortSignal.timeout(12000),
      });
      if (res.status < 400) return { url, ok: true, status: res.status };
      if (method === 'HEAD' && (res.status === 405 || res.status === 403)) continue;
      return { url, ok: false, status: res.status };
    } catch (err) {
      if (method === 'HEAD') continue;
      return { url, ok: false, status: err.name || 'ERR' };
    }
  }
  return { url, ok: false, status: 'ERR' };
}

const CONCURRENCY = 10;
const failures = [];
let idx = 0;

async function worker() {
  while (idx < urls.length) {
    const url = urls[idx++];
    const res = await checkUrl(url);
    if (!res.ok) failures.push(res);
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));

if (failures.length > 0) {
  console.error(`\nFAILED: ${failures.length} external URL(s) returned errors:`);
  for (const f of failures) {
    console.error(`  [${f.status}] ${f.url} (in ${urlMap.get(f.url).slice(0, 3).join(', ')})`);
  }
  process.exit(1);
}

console.log(`OK — all ${urls.length} external URLs resolved with HTTP < 400.`);
