---
name: attest-human-review
description: Help a named person review ppmi-kb concept pages against their primary sources in a review app that shows the evidence for each claim, and record a human attestation (`verified: by: human:<github-handle>`) that raises a page's trust tier to human-reviewed. Use when someone says they want to review, sign off on, or attest a page.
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

2. **Check the page against its sources.** Read the page. Fetch every
   `sources:` document again and read it; do not rely on the stored `excerpt`
   or on an earlier machine check. For every checkable claim in the
   frontmatter and body (dates, version numbers, amendment numbers,
   enrollment targets, eligibility criteria, identifiers) find the text that
   backs it and note where it is: the PDF page or section, or the registry
   field. Sort the claims into three groups:
   - **differs**: a source says something else, or sources disagree;
   - **supported**: a cited source backs it;
   - **uncited**: the page cites nothing for it. Say what you found, or that
     you did not check.
   Run `just check-links` for the page's URLs.

3. **Build the review app for that page.** Write the three groups as a review
   packet (see [The review app](#the-review-app)) and build it:

   ```bash
   node .claude/skills/attest-human-review/review-app/build.mjs build/review/<slug>.json --out build/review/<slug>.html
   ```

   Open the HTML file for the person in a browser. It shows each proposed
   change with the page's text beside the source quotes, links and page
   numbers, the edit you propose, and a choice for each. Supported and uncited
   claims are listed below the changes. A page with nothing to change still
   gets the app, so the person has the evidence in one place. Do not summarize
   a claim as "verified" yourself. Lay out the evidence and let the person
   check it against the document.

4. **Wait for the person's decisions.** They choose an option on each change
   and press **Copy decisions**, then paste the text to you. Each line
   carries `[<change-id>=<option>]`. Apply only what they chose, following
   `.claude/skills/ppmi-page-standards`, and set `revised.at`. Decisions
   approve edits. They are not an attestation, and neither is a page with
   nothing to decide: record nothing yet.

   Then show the person the corrected page (rebuild the app from the edited
   page, or show the diff) and wait for them to tell you one of: it matches;
   it needs another correction; they are not the right person to judge it. If
   it needs a correction, return to step 2 for that page.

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

   Put the evidence in the pull request **description**, so whoever approves
   it can follow the reasoning. Add each change's chosen option to the packet
   as `"decisions": {"<change-id>": "<option>"}` and paste the output of:

   ```bash
   node .claude/skills/attest-human-review/review-app/build.mjs build/review/<slug>.json --markdown
   ```

   Do not post it as a comment: the [AI Covenant](../../../AI_COVENANT.md)
   keeps AI tools out of pull request discussion. State in the description
   what the review did not cover, such as the uncited claims.

   Note the review in `knowledge/log.md`: who reviewed which pages.

## The review app

`review-app/template.html` is a self-contained page: no network access, no
dependencies. `review-app/build.mjs` checks a packet and embeds it in a copy
of the template. Keep packets and built pages under `build/review/`, which is
not committed. `review-app/packet.example.json` is a complete packet.

```json
{
  "context": "ppmi-kb human review · page 1 of 3",
  "checked_at": "2026-12-22",
  "page": { "title": "…", "path": "knowledge/studies/….md", "url": "https://…" },
  "sources": { "reg1": { "title": "ClinicalTrials.gov NCT…", "url": "https://…" } },
  "changes": [{
    "id": "start-date",
    "kind": "differs",
    "title": "One line naming the problem",
    "why": "Two or three plain sentences.",
    "where": "start_date field",
    "page": ["start_date: \"2010-04-20\""],
    "evidence": [{ "source": "reg1", "loc": "Study record", "tone": "differs", "quote": "…", "note": "…" }],
    "edits": [{ "field": "start_date", "before": "2010-04-20", "after": "2010-06" }],
    "options": [
      { "value": "approve", "label": "Change to June 2010", "recommended": true },
      { "value": "keep", "label": "Keep April 20, 2010" }
    ]
  }],
  "confirmed": [{ "claim": "…", "quote": "…", "source": "reg1", "loc": "p. 6" }],
  "uncited": [{ "claim": "…", "finding": "Not checked. …", "sources": [], "loc": "" }]
}
```

- `kind` is `differs` (a source contradicts the page), `conflict` (sources
  disagree with each other) or `sources` (a correct claim lacks a citation).
- `tone` says whether a quote `supports` the page or `differs` from it. Show
  the quotes that support the page as well as those that differ.
- `quote` is copied from the document. For a registry record, give its
  fields and values. Never paraphrase inside a quote.
- Every change offers an option that leaves the page as written. Mark at
  most one option `recommended`, and recommend keeping the page when the
  weight of the sources supports it.
- Source links must be `https://`. Give `loc` as the PDF page, not the page
  number printed in the document.

The app keeps decisions only in the reviewer's browser. If **Copy decisions**
is blocked, the app shows the text to select and copy by hand. An agent that
drives the browser may also read the choices from the page.

## What not to do

- Do not treat decisions made in the review app as an attestation. They
  approve edits; the person still has to say the corrected page matches.
- Do not add a human attestation while authoring or editing a page, in a bulk
  backfill, or because CI is failing.
- Do not attest on the strength of an earlier machine check. A person reading
  the source is the whole point.
- Do not work around the CI check. If it fails, the named person has not
  authored or approved the pull request yet.
