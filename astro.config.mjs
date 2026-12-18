// @ts-check
import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
import remarkLokfLinks from './remark-lokf-links.mjs';
import remarkStripLeadingTitle from './remark-strip-leading-title.mjs';

// `site` + `base` come from SITE_URL, the address the site is published at.
// .github/workflows/pages.yml sets it to the repository's GitHub Pages URL, so
// the same build works as a public project page
// (https://bridge-analytics-org.github.io/ppmi-kb/, base "/ppmi-kb") and as a
// private Pages site (a generated *.pages.github.io host, base "/"). Without
// SITE_URL (local dev, tests, validate.yml) the site builds at base "/".
// Internal links use the href() helper in src/lib/lokf.ts, which prefixes
// import.meta.env.BASE_URL. The remark plugins rewrite concept `.md`
// cross-links to base-aware routes and drop a body's redundant leading
// `# Title` (the layout renders it from frontmatter).
const siteUrl = new URL(process.env.SITE_URL || 'https://bridge-analytics-org.github.io/');
const base = siteUrl.pathname.replace(/\/+$/, '') || '/';

export default defineConfig({
  site: siteUrl.origin,
  base,
  prerenderConflictBehavior: existsSync('lokf.views.yaml') ? 'error' : 'warn',
  markdown: {
    // Mermaid blocks are left unhighlighted so the client script in
    // src/layouts/Base.astro can draw them as diagrams (`math` is Astro's
    // default exclusion, kept).
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    remarkPlugins: [
      [remarkLokfLinks, { base }],
      remarkStripLeadingTitle,
    ],
  },
});
