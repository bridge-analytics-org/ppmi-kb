---
name: attest-human-review
description: Help a named person review ppmi-kb concept pages against their primary sources and record a human attestation (`verified: by: human:<github-handle>`) that raises a page's trust tier to human-reviewed. Use when someone says they want to review, sign off on, or attest a page.
---

# Attest a human review

## What an attestation means

A `verified:` entry with `by: human:<github-handle>` is that person's statement:
"I read this page against the source documents it cites, and it matches them."
It raises the page's trust tier from `machine-confirmed` to `human-reviewed`,
which readers of the public site see.

An agent may **write** the entry. Only the person may **make** the statement.
You are preparing a review and recording its outcome; you are never the
reviewer.

No signing software is involved. The entry is bound to the person by GitHub:
CI (`scripts/check-human-attestations.mjs`) rejects a new `human:<handle>`
entry unless `<handle>` authored the pull request or approved its latest
commit.

## Rules

- Attest only for the person you are working with, and only under the GitHub
  login `gh api user -q .login` returns. Never write another person's handle.
- Attest a page only after the person has seen the review packet for **that
  page** and said, in their own words, that it matches. "Looks fine, do them
  all" covers the pages they have actually been shown, not the rest.
- If the person finds an error, the page is not attested. Fix it first (see
  step 4).
- Never attest in a session with no person present (scheduled or CI runs).
- Do not remove or edit existing `verified:` entries. The list is append-only.

## Workflow

1. **Identify the reviewer and the pages.** Run `gh api user -q .login` and
   confirm with the person that this is the handle to attest under. Agree the
   list of pages; work through them one at a time.

2. **Build the review packet for one page.** Read the page and present:
   - every checkable claim in the frontmatter and body — dates, version
     numbers, amendment numbers, enrollment targets, eligibility criteria,
     identifiers — each next to the `sources:` entry that backs it, with that
     entry's `excerpt` and a link to the `resource`, and the page or section
     to look at where the body cites one;
   - any claim with **no** backing source, called out separately;
   - the result of `just check-links` for the page's URLs.
   Do not summarize a claim as "verified" yourself. Lay out the evidence and
   let the person check it against the document.

3. **Wait for the person's decision on that page.** They open the sources,
   read, and tell you one of: it matches; it needs a correction; they are not
   the right person to judge it. Record nothing until they say it matches.

4. **If a correction is needed**, make the edit following
   `.claude/skills/ppmi-page-standards`, set `revised.at`, show the person the
   change, and return to step 2 for that page.

5. **Record the attestation.** Append to the page's `verified:` list, after
   the existing entries:

   ```yaml
   verified:
     - by: antigravity/gemini-4-neon
       at: 2026-12-15T23:40:00Z
     - by: human:<github-handle>
       at: <now, UTC, e.g. 2026-12-18T17:05:00Z>
   ```

   `at` must be the current time and later than `generated.at` and
   `revised.at`. Commit each page, or each sitting's pages, with a message
   that names the reviewer and the pages.

6. **Check and open the pull request.** Run `just check`, `npm test` and
   `just check-verified`. Then either:
   - the reviewer opens the pull request from their own GitHub account (the
     `gh` login from step 1), or
   - someone else opens it and the reviewer **approves** it on GitHub. An
     approval covers one commit: if the branch changes afterwards, they
     approve again.

   Note the review in `knowledge/log.md`: who reviewed which pages.

## What not to do

- Do not add a human attestation while authoring or editing a page, in a bulk
  backfill, or because CI is failing.
- Do not attest on the strength of an earlier machine check. A person reading
  the source is the whole point.
- Do not work around the CI check. If it fails, the named person has not
  authored or approved the pull request yet.
