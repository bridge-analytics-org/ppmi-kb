# Security policy

## Reporting a vulnerability

Please report security issues privately, through GitHub's private
vulnerability reporting: open
<https://github.com/bridge-analytics-org/ppmi-kb/security/advisories/new>, or
use the **Report a vulnerability** button under the repository's **Security**
tab.

Do not open a public issue for a vulnerability, and do not include exploit
details in a pull request.

## Scope

In scope:

- The site code (`src/`, the `remark-*.mjs` plugins), in particular anything
  that could let content in `knowledge/` run a script in a reader's browser.
- The scripts in `scripts/` and the workflows in `.github/workflows/`.
- Credentials, personal data or participant-level data committed by mistake.
  This repository is meant to hold study-level documentation only.

Out of scope:

- A page that is factually wrong or out of date. That is a content problem:
  open an issue or a pull request (see [CONTRIBUTING.md](CONTRIBUTING.md)).
- `ppmi-info.org` and the documents hosted there, which this project does not
  operate.
