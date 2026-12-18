# Contributing to the PPMI Study Knowledge Base

Corrections and additions are welcome. The knowledge base is only useful if
each page matches the PPMI source documents it cites, so most of this guide is
about keeping that true.

## Reporting an error

Open an issue that names the page, quotes the statement, and links the source
document (with page or section) that shows the correct value.

## Changing or adding a page

1. Run `just setup` once, then `just dev` to preview the site.
2. Edit or add the Markdown file under `knowledge/`. Follow
   `.claude/skills/ppmi-page-standards/SKILL.md`, which defines the required
   frontmatter for each concept type.
3. Ground every date, version and eligibility criterion in a `sources:` entry
   with a verbatim `excerpt` from the cited document.
4. Set `revised.at` (or `generated.at` for a new page) and append a `verified:`
   entry dated at or after it. See [Trust tiers](README.md#trust-tiers) for
   what an entry attests and who may add one.
5. Register a new page in `knowledge/index.md` and note the change in
   `knowledge/log.md`.
6. Run `just check`, `npm test`, `just check-verified` and, for pages whose
   links you touched, `just check-links`.

Do not commit PPMI source documents, copies of tables from `ppmi-info.org`, or
any participant-level data. Link to the source instead.

## Pull requests

Changes land on `main` through a pull request with a passing `check` run and
one approving review.

## Responsible AI use

This knowledge base is built with AI assistance. Please read the
[AI Covenant](AI_COVENANT.md): you own everything you submit, and an AI tool is
never credited as a commit author or co-author.

## Licensing (inbound = outbound)

Contributions to the software (`src/`, `scripts/`, `tests/`, build and CI
configuration) are accepted under the Apache License 2.0. Contributions to the
content (`knowledge/`, `schema/ppmi.yaml`, documentation) are accepted under
CC-BY-4.0. See [NOTICE](NOTICE).
