# yak

CSS-in-JS with styled-components syntax and build-time CSS extraction, for React (Next.js, Vite, Rsbuild, TanStack Start) and Solid (Vite). A Rust SWC plugin, compiled to WASM, transforms the code and extracts the CSS. Bundler loaders then resolve values across files.

## Where things are

- `packages/yak-swc/yak_swc/src/` - the SWC plugin, entry point `lib.rs`
- `packages/yak-internals/` - cross-file resolver, `.yak.ts` evaluator and Vite plugin core. Private, bundled into `@yak/react` and `@yak/solid`
- `packages/yak-react/`, `packages/yak-solid/` - runtimes and bundler integrations
- `packages/yak-eslint-plugin/`, `packages/yak-storybook/` - tooling
- `e2e/` - Playwright tests on every bundler, see `e2e/README.md`
- `docs/` - the yak.style site, pages in `docs/src/content/docs/`
- `examples/` - demo apps

## Commands

Run these from the root with pnpm. Use `--filter <package name>` for a single package.

```bash
pnpm install && pnpm build:swc && pnpm build  # fresh checkout, needs Rust
pnpm test                                     # JS unit and type tests, no Rust or e2e
pnpm --filter yak-internals test parseModule  # one unit test file
pnpm --filter @yak/swc test                   # Rust tests
pnpm --filter docs dev                        # docs site, the playground also needs build:wasm
pnpm format && pnpm format:rust               # writes the fixes
pnpm lint                                     # oxlint and knip, knip needs the pnpm build output

pnpm --filter yak-e2e exec playwright install chromium    # once, before the first e2e run
pnpm --filter yak-e2e test next-app-turbopack css-prop    # one folder of e2e/bundlers, one of e2e/cases
```

Examples, e2e and docs use the built output. Run `pnpm build:swc` after a Rust change and `pnpm build` after a change in `yak-react`, `yak-solid` or `yak-internals`, or you test stale code. Next.js also caches compiled output, so delete the `.next` folder of the app after `pnpm build:swc`.

## SWC fixtures

Each `packages/yak-swc/yak_swc/tests/fixture/<name>/input.tsx` has four generated `output.*.tsx` snapshots. Never edit them by hand. In `packages/yak-swc/yak_swc`:

```bash
cargo test my_fixture           # for the folder my-fixture, dashes become underscores
UPDATE=1 cargo test my_fixture  # write its snapshots, then review the diff
```

Fixtures run with `foldStatic` off, although users get it on by default. Add a `config.json` with `{ "foldStatic": true }` next to `input.tsx` to test folding.

## Changesets

Every branch needs a changeset. Read `.changeset/README.md` before you write one. For a change that package users don't see, like docs or tooling, run `pnpm changeset --empty`.
