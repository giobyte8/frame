# Frame

Frame is a React application for browsing remote galleries of images and other
media organized in directories. It uses a Galleries API for directory and media
metadata and an Estático content server for thumbnails and media files.

## Getting started

### Prerequisites

- Node.js compatible with Vite 7: Node 20.19 or later in the 20.x series, or
  Node 22.12 or later.
- npm and access to a compatible Galleries API and Estático server. Their setup
  is separate from this repository.

### Install and configure

```sh
npm ci
test -e .env || cp template.env .env
```

Edit `.env` to match your services. The addresses in `template.env` are examples.

| Variable | Purpose |
| --- | --- |
| `VITE_GL_API_BASE_URL` | Galleries API base URL. Use `/api` for the Vite proxy or a full URL for a direct connection. A cross-origin API must allow the app's origin through CORS. |
| `PROXY_TARGET` | Backend origin for Vite's `/api` proxy, which forwards the path unchanged. Required by the dev server even for direct connections; also used by preview when proxying. |
| `VITE_ESTATICO_BASE_URL` | Estático base URL for thumbnails and media; it must be reachable from the browser. |

The template uses a direct API URL; change it to `/api` to use the proxy.
Variables prefixed with `VITE_` are exposed to the browser and embedded at build
time, so they must not contain secrets.

Start the app:

```sh
npm run dev
```

Open the URL printed by Vite. The development server listens on network
interfaces (`--host`), so it may be reachable by other devices on your network.
The app's `/root` route lists directories; selecting one opens its gallery at
`/gallery/:directoryId`.

## Environment configuration

One `.env` is enough for most development. To switch configurations, add an
`.env.<mode>` file with overrides and select it with `--mode`. For example:

```sh
npm run dev -- --mode staging
```

Use `npm run build -- --mode staging` for a staging build; `npm run build` uses
`production` mode and loads `.env.production` if present. Modes select
configuration, not deployment. Vite also loads `.env.local` and
`.env.<mode>.local`; mode-specific files override generic ones, and process
environment variables take precedence. Env files are Git-ignored; restart
the dev server after editing them.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run build` | Type-check and build the app into `dist/`. |
| `npm run lint` | Run ESLint. |
| `npm test` | Run the automated tests once. |
| `npm run preview` | Preview the existing build locally. |

Preview inherits the Vite proxy and uses `production` mode by default; use
`npm run preview -- --mode staging` to select another proxy configuration.
Preview does not rebuild or change URLs embedded in the assets. The Vite proxy
is not included in the deployed app, so hosting must route `/api` requests if
used and serve the app for client-side routes such as `/gallery/:directoryId`.

## Tests

Tests use Vitest, React Testing Library, and jsdom. Run `npm test` for the
suite, or pass a path to run a subset, for example:

```sh
npm test -- tests/components/gallery
```

Vitest supports Node 20.x, 22.x, and 24 or later; Node 23 is not supported.
The Vite minimum versions in Prerequisites still apply.

Put new `*.test.ts` or `*.test.tsx` files under `tests/`, generally mirroring
the corresponding `src/` directory. The gallery tests are examples of testing
user-facing interactions with mocked backend data and browser observers. Tests
run without a backend, environment files, or `PROXY_TARGET`.

jsdom does not calculate real layout. Check visual layout, responsive behavior,
and scrolling in a browser when changing those behaviors.

See [AGENTS.md](AGENTS.md) for project architecture and conventions.
