// @ts-check
import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
import remarkLokfLinks from './remark-lokf-links.mjs';
import remarkStripLeadingTitle from './remark-strip-leading-title.mjs';

// `site` + `base` are derived from the bundle's base_iri, so the site works
// both on a custom domain (base "/") and as a GitHub project page
// (base "/<repo>"). Internal links use the href() helper in src/lib/lokf.ts,
// which prefixes import.meta.env.BASE_URL. The remark plugins rewrite concept
// `.md` cross-links to base-aware routes and drop a body's redundant leading
// `# Title` (the layout renders it from frontmatter).
//
// If deployed to private GitHub Pages, private Pages serves at the root of a
// generated *.pages.github.io host, so `site` is that host and `base` is "/".
// Update `site` with the value from:
// `gh api repos/bridge-analytics-org/ppmi-kb/pages -q .html_url`
export default defineConfig({
  site: 'https://refactored-adventure-68rk363.pages.github.io',
  base: '/',
  prerenderConflictBehavior: existsSync('lokf.views.yaml') ? 'error' : 'warn',
  markdown: {
    // Mermaid blocks are left unhighlighted so the client script in
    // src/layouts/Base.astro can draw them as diagrams (`math` is Astro's
    // default exclusion, kept).
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    remarkPlugins: [
      [remarkLokfLinks, { base: '/' }],
      remarkStripLeadingTitle,
    ],
  },
});
