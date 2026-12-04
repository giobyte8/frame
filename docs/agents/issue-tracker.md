# Issue tracker: Local Markdown

Issues and specs live under `.scratch/`.

## Conventions

- Use one directory per feature: `.scratch/<feature-slug>/`.
- Put the spec at `.scratch/<feature-slug>/spec.md`.
- Put each implementation ticket in its own file:
  `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`.
- Record triage state in a `Status:` line near the top; see
  `triage-labels.md` for the role strings.
- Append discussion under `## Comments`.

## Publishing and fetching

Create the appropriate file under the feature directory when publishing.
To fetch a ticket, read its path. For a number without a feature, search
`.scratch/*/issues/<NN>-*.md` and ask which feature if it is ambiguous.

## Wayfinding

- Use `.scratch/<effort>/map.md` as the map and numbered files under its
  `issues/` directory as child tickets.
- Record each child's type in `Type:` and its dependencies in
  `Blocked by: NN, NN`.
- Find the frontier by scanning for open, unblocked, unclaimed children;
  take the lowest number first.
- Claim with `Status: claimed`. Resolve with `Status: resolved`, append
  the answer under `## Answer`, and add a gist and link to the map's
  Decisions-so-far.
