# Frame: Agent Guide

Frame is a React application for browsing remote galleries of images and other
media organized in directories.

## Architecture

- Organize code by role under `src/`: routes, components, hooks, API calls,
  services, and types.
- Keep API requests in `src/api/` and expose server state to components through
  hooks in `src/hooks/`. Use React Query for server-state caching and React
  Context for shared UI state.
- Define API response types in `src/types/api.ts`; consult that file for the
  current contracts.
- Use TypeScript without `any`, and prefer function components and hooks.
- Order imports: React and built-in modules, other third-party packages, project
  modules, then standalone type-only imports. Group mixed value/type imports with
  value imports. Preserve runtime import order when changing it could affect
  behavior, such as CSS or initialization side effects.
- Use React Router for navigation, its data router for routes, and `React.lazy`
  for main route components.
- For setup, environment modes, or deployment, see `README.md`. For changes to
  environment parsing or the proxy, inspect `src/config/env.ts` and
  `vite.config.ts`.

## Styling and UI goals

Follow these goals for new or changed code. Exceptions are appropriate for
experiments or when necessary for the behavior being implemented.

- Prefer Ant Design components; use styled-components when they are not enough.
  Group custom styled components under `S` and use tokens from `src/theme.ts`.
  Prefer styled-components over inline styles and global CSS, except where
  necessary, such as dynamic styles or library resets.
- Lazy-load images when appropriate; immediately visible media may load eagerly.
- Provide skeletons for async loading states and an error boundary for the
  gallery grid so rendering failures do not crash the app.

## Workflow

- Consult `package.json` for available development and validation commands.
- For test conventions and browser checks, see the Tests section in `README.md`.
- Use Conventional Commits, for example `feat(gallery): add grid view`.

## Agent skills

### Issue tracker

For issues and specs, use local Markdown under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

For triage, use the canonical roles in `docs/agents/triage-labels.md`.

### Domain docs

Before exploring code or recording decisions, follow the single-context rules in `docs/agents/domain.md`.
