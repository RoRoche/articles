# Articles

[![Lint](https://github.com/RoRoche/articles/actions/workflows/lint.yml/badge.svg?branch=main)](https://github.com/RoRoche/articles/actions/workflows/lint.yml)
![We recommend IntelliJ IDEA](https://www.elegantobjects.org/intellij-idea.svg)

This repository contains long-form technical articles and the tooling used to
validate them.

## Project layout

```text
.
├── .github/
│   ├── dependabot.yml       # Weekly dependency update checks
│   └── workflows/
│       ├── lint.yml         # Lint checks on pushes and pull requests
│       └── publish-articles.yml # Trigger website deployment on publication
├── scripts/                 # Publication detection and tests
├── rethinking-hexagonal-architecture-with-elegant-objects/
│   ├── header.png           # Article header image
│   └── post.md              # Article source
├── .pre-commit-config.yaml  # Local pre-commit hooks
├── .textlintrc.json         # Prose lint configuration
├── .markdownlint-cli2.jsonc # Markdown lint configuration
├── LICENSE                  # MIT license
├── package.json             # Validation scripts and tool dependencies
└── package-lock.json        # Locked npm dependency versions
```

Each article lives in its own directory, with its Markdown source and any
associated assets together.

## Validate articles

Install the JavaScript tooling:

```sh
npm ci
```

Run the validators:

```sh
npm run lint
```

The prose checks flag common English misspellings and limit sentences to 200
characters.

Or run them separately:

```sh
npm run lint:prose
npm run lint:markdown
npm run lint:metadata
```

Each `post.md` must have a `status` of `draft` or `published` and a
`published_at` field. Dates must be real calendar dates in `yyyy.MM.dd` format
(for example, `"2026.12.01"`). A draft may use `published_at: null`; a
published article must have a date.

The pre-commit configuration validates Markdown and checks metadata for staged
`post.md` files.
To enable the hooks in a Git clone, install [pre-commit](https://pre-commit.com/)
and run:

```sh
pre-commit install
```

Run the publication tests and mutation testing locally:

```sh
npm test
npm run test:mutation
```

Stryker mutates `scripts/publication.cjs` and runs the tests against each
mutation. The mutation job fails below a 95% mutation score. Its HTML report
is written locally to `reports/mutation/mutation.html`. Mutation testing runs
in a separate GitHub Actions job on pushes and pull requests, alongside lint
and tests. Dependabot checks npm dependencies and GitHub Actions for updates
weekly.

## Publish to the website

On pushes to `main`, the publication workflow compares the previous and new
revisions of each changed `post.md`. It triggers the website deployment when an
article becomes publishable: `status: published`, a valid non-null
`published_at`, and no explicit `draft: true`. Adding a date to an already
published but undated article also triggers a deployment. Several publications
in one push produce one deployment request.

The workflow does not trigger for edits to articles that were already
publishable, removals, or asset-only changes. The website's daily deployment
still picks up those changes. The website currently publishes future-dated
articles immediately; `published_at` is not a scheduling mechanism.

To enable immediate deployment, create a fine-grained personal access token:

1. In GitHub, open **Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token**.
2. Select `RoRoche` as resource owner and grant access only to
   `RoRoche/roroche.github.io`. Choose an expiration date.
3. Under **Repository permissions**, set **Contents** to **Read and write**.
   No other write permission is needed for the repository dispatch.
4. Copy the token and add it in this repository under **Settings → Secrets and
   variables → Actions → New repository secret**, named
   `WEBSITE_DISPATCH_TOKEN`. Do not commit the token.
5. Before it expires, create a replacement and update the same secret.

The destination repository already accepts the `articles-updated` dispatch and
builds the latest articles from `main`. The token grants content write access
to the website repository, so protect this repository's `main` branch and
restrict who can modify its workflows. If the secret is missing, expired or
lacks permission, the publication workflow fails visibly; the website's daily
deployment remains available.
