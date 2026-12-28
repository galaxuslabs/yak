# @yak/react

## 10.2.4

### Patch Changes

- Fixes a bug where a nested `css` lost its styles when a condition inside it was an empty string: ``const Box = styled.div<{ $open?: boolean; $label?: string }>`${({ $open, $label = "" }) => { const text = $label.trim(); return $open && css`color: green; ${text && css`font-weight: bold;`}`; }}` `` now sets `color: green` for `<Box $open $label="" />` ([#855](https://github.com/galaxuslabs/yak/pull/855)) Thanks @imeerkhurram!
- Updated dependencies:
  - @yak/swc@10.2.4

## 10.2.3

### Patch Changes

- Fixes a bug where dev builds of `@storybook/nextjs` and other webpack setups with `@pmmmwh/react-refresh-webpack-plugin` failed with `Module parse failed` ([#845](https://github.com/galaxuslabs/yak/pull/845))
- Updated dependencies:
  - @yak/swc@10.2.3

## 10.2.2

### Patch Changes

- A dynamic value whose `if` can end without `return` now renders faster, like ``const Sidebar = styled.aside<{ $open?: boolean; $pinned?: boolean; $width?: number; $railWidth?: number }>`width: ${({ $open, $pinned, $width, $railWidth }) => { if ($open) { if ($pinned) return $width; if ($width) return 240; } if ($pinned) return $railWidth; return 0; }}px;` `` ([#823](https://github.com/galaxuslabs/yak/pull/823))

- Fixes a bug where a dynamic value without a unit, like ``const Box = styled.div<{ $bg?: string }>`background: ${({ $bg }) => $bg};` ``, threw no error in development for a missing `$bg` and took the background of an outer `Box` in production ([#825](https://github.com/galaxuslabs/yak/pull/825))

- Fixes a bug where a component lost the styles on the left side of `||`: ``const Button = styled.button<{ $primary?: boolean }>`${({ $primary }) => ($primary && css`color: red;`) || css`color: blue;`}` `` now sets `color: red` for `<Button $primary />` ([#836](https://github.com/galaxuslabs/yak/pull/836))

- Fixes a bug where a style function that changes a prop rendered wrong styles, changed the variable passed to the prop or broke the build: ``const Box = styled.div<{ $n: number }>`left: ${({ $n }) => $n++}px; top: ${({ $n }) => $n}px;` `` now sets `left` and `top` to `3px` for `$n={3}` ([#831](https://github.com/galaxuslabs/yak/pull/831))
- Updated dependencies:
  - @yak/swc@10.2.2

## 10.2.1

### Patch Changes

- Fixes a bug where `attrs` on a component that accepts the props of several HTML elements failed with "Expression produces a union type that is too complex to represent", like `` styled(Title).attrs({ id: "title" })`color: red;` `` with `const Title = (props: JSX.IntrinsicElements["h1" | "p" | "label"]) => …` ([#810](https://github.com/galaxuslabs/yak/pull/810))

- Fixes a bug where a component that extends a default exported styled component from the same file kept the base styles, like `Blue` rendering red in ``const Base = styled.div`color: red;`; export const Blue = styled(Base)`color: blue;`; export default Base;`` ([#808](https://github.com/galaxuslabs/yak/pull/808)) Thanks @drewbitt!

- Fixes a bug where installs failed under a minimum release age because the required version of `@babel/parser` or `@oxlint/plugins` was too new ([#811](https://github.com/galaxuslabs/yak/pull/811))
- Updated dependencies:
  - @yak/swc@10.2.1

## 10.2.0

### Minor Changes

- Props that `attrs` sets are now optional on the component, like `$size` in `` const Icon = styled.svg.attrs({ $size: 24 })<{ $size: number }>`width: ${({ $size }) => $size}px;` `` that renders as `<Icon />` ([#800](https://github.com/galaxuslabs/yak/pull/800))

- Importing an `atoms()` value from another file is no longer supported and fails the build, export the class names as a string like `export const buttonClasses = "shadow-md rounded"` and call `atoms(buttonClasses)` in the file that uses it ([#803](https://github.com/galaxuslabs/yak/pull/803))

- `styled(Component)` no longer applies the `defaultProps` of a function component, which React 19 already ignores in JSX. Use default parameters like `const Price = ({ currency = "CHF" }) => <b>{currency}</b>` ([#759](https://github.com/galaxuslabs/yak/pull/759))

- Rsbuild now compiles yak components that come from an installed package in `node_modules` ([#787](https://github.com/galaxuslabs/yak/pull/787))

### Patch Changes

- Fixes a bug where `attrs` failed the type check for a hyphenated attribute like `styled.div.attrs({ "data-foo": "" })`. ([#800](https://github.com/galaxuslabs/yak/pull/800))

- Fixes a bug where interpolations could not read a prop that `attrs` returns, like `$muted` in `` styled.input.attrs(({ disabled }) => ({ $muted: disabled }))`opacity: ${({ $muted }) => ($muted ? 0.5 : 1)};` `` ([#800](https://github.com/galaxuslabs/yak/pull/800))

- Fixes a bug where a `css` prop inside a destructuring declaration rendered without styles, like ``const { getByText } = render(<div css={css`color: red;`} />)`` ([#783](https://github.com/galaxuslabs/yak/pull/783)) Thanks @drewbitt!

- Styled components with dynamic values like ``${({ $active }) => $active && css`color: red;`}``, constant `.attrs({...})` or a chain like `styled(styled(Button))` render faster ([#754](https://github.com/galaxuslabs/yak/pull/754))

- A component with a dynamic value like `width: ${({ $width }) => $width}px` now compiles to less JavaScript ([#772](https://github.com/galaxuslabs/yak/pull/772))

- `atoms()` accepts `null` and `undefined`, so an optional prop works as a condition: `atoms("flex", $wide && "w-full")` ([#768](https://github.com/galaxuslabs/yak/pull/768))

- Styled components with dynamic values like ``${({ $active }) => $active && css`color: red;`}`` compile to less JavaScript ([#807](https://github.com/galaxuslabs/yak/pull/807))

- A styled component whose dynamic values use a `switch`, an `if` block, a nested `css` literal, `atoms` or a renamed or default prop like `({ $size = "m" }) => ...` now renders as a plain element where you use it in the same file ([#802](https://github.com/galaxuslabs/yak/pull/802))

- Fixes a bug where a call to a function that returns mixins, like `${(p) => size(p.$big)}`, added no styles, the build now fails and asks you to write the condition in the template like `${(p) => (p.$big ? large : small)}` ([#803](https://github.com/galaxuslabs/yak/pull/803))

- Fixes a bug where an imported mixin that a function returns, like `${(p) => p.$on && importedMixin}`, added no styles, the build now fails and asks you to wrap it in a `css` literal like ``${(p) => p.$on && css`${importedMixin}`}`` ([#803](https://github.com/galaxuslabs/yak/pull/803))

- Fixes a bug where `vite dev` failed with an `ENOENT` on the CSS of a yak component in a file of an installed package ([#787](https://github.com/galaxuslabs/yak/pull/787))

- Fixes a bug where a constant from an installed package, like `${layout.reading}` from `import { layout } from "my-ui"`, failed in Vite with "Error while resolving cross-file selectors" ([#787](https://github.com/galaxuslabs/yak/pull/787))
- Updated dependencies:
  - @yak/swc@10.2.0

## 10.1.0

### Minor Changes

- Constants built from other constants of the same file with a template literal now work in styles like `` const NEGATIVE_GAP = `-${GAP / 2}px` `` ([#709](https://github.com/galaxuslabs/yak/pull/709))

- A missing `:` or an unmatched bracket in styles now stops the build with an error that shows the line, like `color red;` or `@media (min-width: 600px {`, so fix the lines it reports when you update ([#684](https://github.com/galaxuslabs/yak/pull/684))

- Static math in styles now supports `**` like `${(GAP + 1) ** 2}px` ([#710](https://github.com/galaxuslabs/yak/pull/710))

- webpack now loads `.yak.ts` files in Node like Turbopack, Rsbuild and Vite do, so they export the same values on every bundler ([#731](https://github.com/galaxuslabs/yak/pull/731))

  `.yak.tsx` files no longer work on webpack, move JSX into a regular `.tsx` file

### Patch Changes

- Fixes a bug where a block that ends without a `;`, like `&:hover { color: blue }`, applied its CSS outside the block, so the element was always blue ([#684](https://github.com/galaxuslabs/yak/pull/684))

- Fixes a bug where a `.yak.ts` file did not reload after a file it imports changed, for example a workspace package or a file loaded with `require()` ([#718](https://github.com/galaxuslabs/yak/pull/718))

- `@yak/react` and `@yak/solid` now require Node.js 22.18+ or 23.6+, the first versions that strip TypeScript types without a flag ([#719](https://github.com/galaxuslabs/yak/pull/719))

- Fixes a bug where an error from a broken import in a `.yak.ts` file stayed after you fixed it until the next edit ([#722](https://github.com/galaxuslabs/yak/pull/722))

- Fixes a bug where a minus before a dynamic value produced invalid CSS: `left: -${({ $x }) => $x}px` now sets `left` to `-32px` for `$x={32}` ([#724](https://github.com/galaxuslabs/yak/pull/724))

- Vite and Next.js with Turbopack no longer print a `module.register()` deprecation warning on Node 26 ([#716](https://github.com/galaxuslabs/yak/pull/716))

- Rsbuild builds with Rsbuild 2.3 or later are faster because yak skips files that do not import `@yak/react` ([#743](https://github.com/galaxuslabs/yak/pull/743))

- Next.js builds with Turbopack are faster because yak utilizes a new filter option that skips files it doesn't need to compile ([#737](https://github.com/galaxuslabs/yak/pull/737))

- Fixes a bug where Vite failed with a syntax error like `Error transforming /…/package.json` on `import pkg from "./package.json"` ([#735](https://github.com/galaxuslabs/yak/pull/735))

- The docs moved to [yak.style](https://yak.style) ([#728](https://github.com/galaxuslabs/yak/pull/728))
- Updated dependencies:
  - @yak/swc@10.1.0

## 10.0.0

`next-yak` is now `@yak/react`. The [migration guide](https://yak.js.org/docs/migration-from-next-yak) covers the switch.

### Major Changes

- Rename `next-yak` to `@yak/react`.
- `@yak/react` is ESM only and needs Node.js 22.18 or later.
- Remove CSS Modules. `@yak/react` always writes plain CSS, and the options `experiments.transpilationMode` and `experiments.suppressDeprecationWarnings` no longer exist.
- Move the option `experiments.debug` to `debug`.

### Patch Changes

- Support Next.js 16.4.
- Resolve cross-file constants, mixins and styled components that a file exports with a local export list (`export { x }`, `export { x as y }`, `export { x as default }`) or re-exports from an import.
- Relative `url()` paths in yak styles load their files, also with Rsbuild and when a mixin from another directory uses them.
- Fix Rsbuild builds with `@rsbuild/plugin-babel` that failed with ".inputSourceMap must be a boolean, object, or undefined".
- Remove the two "Module not found" warnings that Turbopack showed for the `.yak` file evaluator.
- Use `@yak/swc` 10.0.0.

## 10.0.0-rc.2

### Patch Changes

- Relative `url()` paths in yak styles load their files, also when a mixin from another directory uses them. ([#693](https://github.com/galaxuslabs/yak/pull/693))

- With Rsbuild, relative `url()` paths in yak styles load their files. ([#694](https://github.com/galaxuslabs/yak/pull/694))

- Remove the two "Module not found" warnings that Turbopack showed for the `.yak` file evaluator ([#696](https://github.com/galaxuslabs/yak/pull/696))
- Updated dependencies:
  - @yak/swc@10.0.0-rc.2

## 10.0.0-rc.1

### Major Changes

- Remove CSS Modules. `@yak/react` now always writes plain CSS. Remove the options `experiments.transpilationMode` and `experiments.suppressDeprecationWarnings` from the config. ([#667](https://github.com/galaxuslabs/yak/pull/667))

- Move the option `experiments.debug` to `debug`. ([#680](https://github.com/galaxuslabs/yak/pull/680))

- `@yak/react` is now ESM only and needs Node.js 22.18 or later. ([#668](https://github.com/galaxuslabs/yak/pull/668))

### Patch Changes

- Update dependencies and add support for next.js 16.4 ([#688](https://github.com/galaxuslabs/yak/pull/688))

- Resolve cross-file constants, mixins and styled components that are exported with a local export list (`export { x }`, `export { x as y }`, `export { x as default }`) or re-exported from an import. ([#676](https://github.com/galaxuslabs/yak/pull/676))

- Fix Rsbuild builds with `@rsbuild/plugin-babel` failing with ".inputSourceMap must be a boolean, object, or undefined" ([#675](https://github.com/galaxuslabs/yak/pull/675))
- Updated dependencies:
  - @yak/swc@10.0.0-rc.1

## 10.0.0-rc.0

### Major Changes

- Rename `next-yak` to `@yak/react`. ([#665](https://github.com/galaxuslabs/yak/pull/665))

### Patch Changes

- Updated dependencies:
  - @yak/swc@10.0.0-rc.0

## 9.10.2

### Patch Changes

- `transpilationMode: "Css"` now lets co-located `.yak.css` files be imported from any module. ([#553](https://github.com/galaxuslabs/yak/pull/553))
- yak-swc@9.10.2

## 9.10.1

### Patch Changes

- Respect Vite's file access restrictions when loading virtual CSS modules in the dev server. ([#660](https://github.com/galaxuslabs/yak/pull/660))
- yak-swc@9.10.1

## 9.10.0

### Minor Changes

- Update dependencies and publish the direct dependencies with semver ranges instead of exact pins ([#641](https://github.com/galaxuslabs/yak/pull/641))

### Patch Changes

- Fix an issue where a css prop combined with a spread didn't hydrate on SolidJS. ([#645](https://github.com/galaxuslabs/yak/pull/645))

- Fix Turbopack rewriting files that import next-yak without declaring styles ([#642](https://github.com/galaxuslabs/yak/pull/642))
- Updated dependencies:
  - yak-swc@9.10.0

## 9.9.0

### Minor Changes

- Add support for `SolidJS` together with the new `@yak/solid` package ([#632](https://github.com/galaxuslabs/yak/pull/632))

### Patch Changes

- Reject `css` prop values which can not apply styles (e.g. `css={[a, b]}` or `css={{ color: "red" }}`) ([#637](https://github.com/galaxuslabs/yak/pull/637))

- Fix parsing of `.jsx`, `.js`, `.mjs` and `.cjs` files with Turbopack and Rsbuild ([#639](https://github.com/galaxuslabs/yak/pull/639))
- Updated dependencies:
  - yak-swc@9.9.0

## 9.8.0

### Patch Changes

- Updated dependencies:
  - yak-swc@9.8.0

## 9.7.0

### Minor Changes

- Improve runtime render performance by collecting class names via string append instead of Set round-trips, rendering styled() composition chains as a single wrapper and skipping prop/style processing entirely for static components ([#558](https://github.com/galaxuslabs/yak/pull/558))

  Components with fully static styles no longer receive a default `style: {}` prop, and a user-passed `style` object is forwarded by reference instead of cloned on every render; components with dynamic styles are unchanged.

- The runtime no longer deduplicates class names, so the same class applied twice — e.g. an `atoms()` utility that is already on the element, or a shared `css` block toggled by two conditions — now appears twice in the class attribute. This is rendering-neutral, as CSS applies a class once however often it is listed. ([#558](https://github.com/galaxuslabs/yak/pull/558))

- Add JSX folding: a usage of a styled component declared in the same file compiles to a plain element, skipping the runtime wrapper. Rendering gets considerably faster, and nothing needs configuring. ([#568](https://github.com/galaxuslabs/yak/pull/568))

  ```tsx
  const Icon = styled.span<{ $active?: boolean }>`
    min-height: 24px;
    ${({ $active }) =>
      $active &&
      css`
        color: red;
      `}
  `;
  const App = () => <Icon $active={on} />;

  // compiles to
  const App = () => <span className={"yak-icon" + (on ? " yak-icon--active" : "")} />;
  ```

  What folds:

  - A fully static component folds to its plain element.
  - `styled(Component)` folds to the wrapped component, which may be imported.
  - A fully static `styled(Parent)` chain collapses to the base element, at any depth, with the class names merged parent-first. The declaration flattens too, so an exported chain ships one wrapper and its unused base components drop out.

  What keeps the runtime path: spread props, a `theme` prop, dynamic css values, `.attrs()`, and components not declared as a top-level `const`. A chain also stays a chain when its parent is dynamic, imported, or bound with `let`.

  Set `foldStatic: false` to turn folding off; it also gates the css prop fold.

  Caveats: a folded usage is no longer a component, so it does not appear in React DevTools or component stacks, and `child.type === Icon` no longer matches it. Foreign `$props` on a folded usage are forwarded to the element, not stripped. Prop expressions still run the same number of times, in the same order, as the original JSX — except in code React's purity rule already forbids: an unread `$prop` is dropped without running, and a getter behind a member read (`$a={obj.x}`) can fire once per condition. The FAQ has the full rules.

### Patch Changes

- Fix the css prop dropping spread props: `<div css={css`...`} {...props} />` now forwards `onClick`, `aria-*` and every other prop to the element instead of keeping only `className` and `style`. ([#582](https://github.com/galaxuslabs/yak/pull/582))
- Updated dependencies:
  - yak-swc@9.7.0

## 9.6.0

### Minor Changes

- Add `globalStyle` to write global styles that are extracted at build time and apply once the file is imported ([#571](https://github.com/galaxuslabs/yak/pull/571))

### Patch Changes

- Updated dependencies:
  - yak-swc@9.6.0

## 9.5.1

### Patch Changes

- Add a `strictCssProp` option (default `true`) that fails the build on a `css` prop next-yak can't handle. Turn it off to leave unrecognized `css` props untouched, e.g. when another library on the same element uses its own `css` prop. Invalid `css` props are now left in place rather than silently stripped. ([#574](https://github.com/galaxuslabs/yak/pull/574))
- Updated dependencies:
  - yak-swc@9.5.1

## 9.5.0

### Minor Changes

- Declare React >=19 as peer dependency. ([#561](https://github.com/galaxuslabs/yak/pull/561))

  The runtime already requires React 19 since 8.0.0 — `useTheme` is built on the `use()` hook (added for async RSC theme contexts in #429), which does not exist in React 18. The peer dependency range just didn't reflect that yet, so React 18 installs would pass `npm install` and then crash at runtime when rendering a themed or dynamic component. This makes the existing requirement explicit.

- Add rsbuild 2 support with the new `next-yak/rsbuild` plugin ([#562](https://github.com/galaxuslabs/yak/pull/562))

- Update dependencies ([#566](https://github.com/galaxuslabs/yak/pull/566))

### Patch Changes

- Updated dependencies:
  - yak-swc@9.5.0

## 9.4.2

### Patch Changes

- Fix type issues for cjs consumers ([#546](https://github.com/galaxuslabs/yak/pull/546))

- Updated all dependencies ([#539](https://github.com/galaxuslabs/yak/pull/539))

- fix css resolution for vite rsc ([#529](https://github.com/galaxuslabs/yak/pull/529))

- Improve error messages for unsupported cross-file exports ([#533](https://github.com/galaxuslabs/yak/pull/533))

- Emit an error when a dynamic interpolation is used inside an at-rule query. ([#534](https://github.com/galaxuslabs/yak/pull/534))

- Fixed types in bun workspaces ([#531](https://github.com/galaxuslabs/yak/pull/531))

- Fix HMR full page reloads for styled-only files by injecting `$RefreshReg$` for exported styled components ([#524](https://github.com/galaxuslabs/yak/pull/524))
- Updated dependencies:
  - yak-swc@9.4.2

## 9.4.1

### Patch Changes

- Fix multi env evaluator lifecycle in shared environment builds ([#512](https://github.com/galaxuslabs/yak/pull/512))

- Drop @babel/traverse in favor of @babel/parser (smaller footprint and faster parsing) ([#516](https://github.com/galaxuslabs/yak/pull/516))

- Update all dependencies ([#518](https://github.com/galaxuslabs/yak/pull/518))

- Fix vite build hang with multi-environment builds ([#510](https://github.com/galaxuslabs/yak/pull/510))

- Fix React Fast Refresh full page reloads for styled-only files by renaming internal component function from `yak` to `Yak` ([#520](https://github.com/galaxuslabs/yak/pull/520))
  - yak-swc@9.4.1

## 9.4.0

### Minor Changes

- Add turbopack support with worker based .yak.ts evaluation ([#485](https://github.com/galaxuslabs/yak/pull/485))

### Patch Changes

- Updated dependencies:
  - yak-swc@9.4.0

## 9.3.0

### Minor Changes

- Evaluate TypeScript files inside Node.js workers with types stripped out ([#476](https://github.com/galaxuslabs/yak/pull/476))

### Patch Changes

- Add basePath as new vite plugin option for monorepo setups ([#493](https://github.com/galaxuslabs/yak/pull/493))

- Fix theme augmentation ([#497](https://github.com/galaxuslabs/yak/pull/497))

- Fix vite plugin HMR under windows ([#496](https://github.com/galaxuslabs/yak/pull/496))
  - yak-swc@9.3.0

## 9.2.0

### Minor Changes

- Improve the debugging API ([#471](https://github.com/galaxuslabs/yak/pull/471))

### Patch Changes

- Add optional peer dependencies ([#470](https://github.com/galaxuslabs/yak/pull/470))

- fix HMR for CSS in Vite ([#477](https://github.com/galaxuslabs/yak/pull/477))

- Export the YakComponent type to fix TS4023 errors when re-exporting styled components with declaration emit enabled ([#483](https://github.com/galaxuslabs/yak/pull/483))

- Report transformation errors during cross file resolve ([#480](https://github.com/galaxuslabs/yak/pull/480))
- Updated dependencies:
  - yak-swc@9.2.0

## 9.1.0

### Minor Changes

- Add deprecation warning for `:global()` selectors ([#448](https://github.com/galaxuslabs/yak/pull/448))

### Patch Changes

- Add experimental vite support ([#434](https://github.com/galaxuslabs/yak/pull/434))

- Unified CSS import configuration with placeholder support ([#454](https://github.com/galaxuslabs/yak/pull/454))
- Updated dependencies:
  - yak-swc@9.1.0

## 9.0.0

### Patch Changes

- Updated dependencies:
  - yak-swc@9.0.0

## 8.0.2

### Patch Changes

- Fix turbopack loader invocation by transpiling to CJS instead of ESM ([#441](https://github.com/galaxuslabs/yak/pull/441))
  - yak-swc@8.0.2

## 8.0.1

### Patch Changes

- Fix plugin invocation in turbopack loader ([#438](https://github.com/galaxuslabs/yak/pull/438))
  - yak-swc@8.0.1

## 8.0.0

### Major Changes

- Add limited Turbopack support (Limitation: .yak files can't use `import` statements) ([#421](https://github.com/galaxuslabs/yak/pull/421))

- Update to Next.js 16 ([#420](https://github.com/galaxuslabs/yak/pull/420))

### Minor Changes

- Add support for async RSC Yak Theme Contexts (yak.context.ts) ([#429](https://github.com/galaxuslabs/yak/pull/429))

### Patch Changes

- Allow exporting Yak components as default expressions ([#402](https://github.com/galaxuslabs/yak/pull/402))
- Updated dependencies:
  - yak-swc@8.0.0

## 7.0.0

### Minor Changes

- extract the cross-file resolution logic to make it reusable with different bundlers ([#389](https://github.com/galaxuslabs/yak/pull/389))

### Patch Changes

- Updated all packages ([#400](https://github.com/galaxuslabs/yak/pull/400))

- Fix playground cross-file resolving ([#401](https://github.com/galaxuslabs/yak/pull/401))
- Updated dependencies:
  - yak-swc@7.0.0

## 6.0.0

### Patch Changes

- Updated dependencies:
  - yak-swc@6.0.0

## 5.7.2

### Patch Changes

- Updated dependencies:
  - yak-swc@5.7.2

## 5.7.1

### Patch Changes

- Fixed css variables not being applied ([#381](https://github.com/galaxuslabs/yak/pull/381))
  - yak-swc@5.7.1

## 5.7.0

### Minor Changes

- Added support for atoms in CSS prop & enhanced atoms function to manipulate class names and styles in a callback ([#375](https://github.com/galaxuslabs/yak/pull/375))

### Patch Changes

- Improve typings ([#363](https://github.com/galaxuslabs/yak/pull/363))

- Added a new type 'GenericYakComponentOf<>' to be used for generic components ([#371](https://github.com/galaxuslabs/yak/pull/371))
- Updated dependencies:
  - yak-swc@5.7.0

## 5.6.1

### Patch Changes

- Updated dependencies:
  - yak-swc@5.6.1

## 5.6.0

### Minor Changes

- Add support for custom web components ([#353](https://github.com/galaxuslabs/yak/pull/353))

- Add new "experiments.transpilationMode" option to transpile to CSS instead of CSS Modules ([#349](https://github.com/galaxuslabs/yak/pull/349))

### Patch Changes

- Improve cross file compilation performance by removing the serialization ([#346](https://github.com/galaxuslabs/yak/pull/346))

- Fixed an issue with the replacement of nested constants ([#357](https://github.com/galaxuslabs/yak/pull/357))
- Updated dependencies:
  - yak-swc@5.6.0

## 5.5.0

### Minor Changes

- Updated all dependencies ([#332](https://github.com/galaxuslabs/yak/pull/332))

### Patch Changes

- Add support for turbopacks relative filepaths ([#334](https://github.com/galaxuslabs/yak/pull/334))
- Updated dependencies:
  - yak-swc@5.5.0

## 5.4.0

### Minor Changes

- Add support for `@property` inside `styled` and `css` tags ([#327](https://github.com/galaxuslabs/yak/pull/327))

### Patch Changes

- Updated dependencies:
  - yak-swc@5.4.0

## 5.3.1

### Patch Changes

- Fix animation references by using "global()" instead of ":global()" ([#323](https://github.com/galaxuslabs/yak/pull/323))
- Updated dependencies:
  - yak-swc@5.3.1

## 5.3.0

### Minor Changes

- use a turbopack compatible swc plugin path ([#318](https://github.com/galaxuslabs/yak/pull/318))

### Patch Changes

- Fix keyframe animation references when used before declaration ([#321](https://github.com/galaxuslabs/yak/pull/321))
- Updated dependencies:
  - yak-swc@5.3.0

## 5.2.2

### Patch Changes

- fix cross file selectors ([#314](https://github.com/galaxuslabs/yak/pull/314))

- fix recursive class name replacement inside mixins ([#317](https://github.com/galaxuslabs/yak/pull/317))
- Updated dependencies:
  - yak-swc@5.2.2

## 5.2.1

### Patch Changes

- fix class name escaping in dev mode ([#310](https://github.com/galaxuslabs/yak/pull/310))
- Updated dependencies:
  - yak-swc@5.2.1

## 5.2.0

### Minor Changes

- Expose `minify` as an explicit option to `withYak`. It defaults to `NODE_ENV === 'production'` ([#302](https://github.com/galaxuslabs/yak/pull/302))

- minify class names for production builds ([#220](https://github.com/galaxuslabs/yak/pull/220))

### Patch Changes

- Automatically add the css prop to all components that can receive `className` and `style`. ([#295](https://github.com/galaxuslabs/yak/pull/295))
- Updated dependencies:
  - yak-swc@5.2.0

## 5.1.0

### Minor Changes

- Improved React DevTools support - Styled components created with next-yak now show up with their actual variable names in React DevTools instead of a generic yak label ([#300](https://github.com/galaxuslabs/yak/pull/300))

### Patch Changes

- Updated dependencies:
  - yak-swc@5.1.0

## 5.0.0

### Major Changes

- Add compatibility with Next.js 15.2.1 ([#281](https://github.com/galaxuslabs/yak/pull/281))

### Patch Changes

- Updated dependencies:
  - yak-swc@5.0.0

## 4.1.1

### Patch Changes

- Fix dead-lock inside webpack caused by css-loader cache ([#275](https://github.com/galaxuslabs/yak/pull/275))

## 4.1.0

### Minor Changes

- improve bundle size by compiling styled.TAG_NAME ([#154](https://github.com/galaxuslabs/yak/pull/154))

### Patch Changes

- Updated dependencies:
  - yak-swc@4.1.0

## 4.0.4

### Patch Changes

- Fix issue with the css prop where it wouldn't be generated when used inside an exported component ([#253](https://github.com/galaxuslabs/yak/pull/253))

- Updated all dependencies ([#251](https://github.com/galaxuslabs/yak/pull/251))

- Updated @types/react to 19.0.2 ([#250](https://github.com/galaxuslabs/yak/pull/250))

- Refactor CSS prop types to improve type inference and consistency ([#257](https://github.com/galaxuslabs/yak/pull/257))
  - Added new type `CSSProp` to be used by custom components to receive the `css` prop in a somewhat typesafe way
  - Updated `css` function to return `ComponentStyle` only

## 4.0.3

### Patch Changes

- fix css prop class name access in nested jsx ([#245](https://github.com/galaxuslabs/yak/pull/245))
- Updated dependencies:
  - yak-swc@4.0.3

## 4.0.2

### Patch Changes

- Enable css prop support for styled components, not just native HTML elements by fixing a bug in the types ([#243](https://github.com/galaxuslabs/yak/pull/243))

- Enable conditional styling for the css prop ([#242](https://github.com/galaxuslabs/yak/pull/242))
- Updated dependencies:
  - yak-swc@4.0.2

## 4.0.1

### Patch Changes

- Updated dependencies:
  - yak-swc@4.0.1

## 4.0.0

### Major Changes

- Upgrade to React 19 ([#234](https://github.com/galaxuslabs/yak/pull/234))

- Add support for Next.js 15.0.4 (SWC 5.x) ([#235](https://github.com/galaxuslabs/yak/pull/235))

## 3.1.0

### Minor Changes

- allow to define a prefix for generated css names like variables ([#232](https://github.com/galaxuslabs/yak/pull/232))

### Patch Changes

- Improve the error message for dynamic css functions when returning invalid values ([#230](https://github.com/galaxuslabs/yak/pull/230))
- Updated dependencies:
  - yak-swc@3.1.0

## 3.0.1

### Patch Changes

- Fix types to allow using constants in keyframes ([#215](https://github.com/galaxuslabs/yak/pull/215))

- Updated React TypeScript definitions: ([#206](https://github.com/galaxuslabs/yak/pull/206))
  - @types/react from 18.2.28 to 18.3.12
  - @types/react-dom from 18.2.13 to 18.3.1

- Fix type inference bug for selectors inside mixins ([#217](https://github.com/galaxuslabs/yak/pull/217))
- Updated dependencies:
  - yak-swc@3.0.1

## 3.0.0

### Major Changes

- Upgrade SWC to 3.x to add support for Next.js 15.0.0 ([#196](https://github.com/galaxuslabs/yak/pull/196))

### Patch Changes

- Updated dependencies:
  - yak-swc@3.0.0

## 2.4.0

### Patch Changes

- Improve hashing of css variables (yak-swc@0.8.0)

## 2.3.0

### Added

- Allow using css prop in jsx components #169

## 2.2.0

### Fixed

- Fixed CSS ordering issues with styled component inheritance by ensuring CSS module imports appear after component dependencies #202

## 2.1.0

### Added

- Added support for generic components with improved type handling
- Enhanced TypeScript type definitions for generic components

### Changed

- Refined type definitions for function components to better work with next-yak
- Improved type inference for generic component props

## 2.0.0

### Added

- Added validation for dynamic property value expressions
- Added explicit error messages for non-arrow function expressions in CSS properties

### Breaking Changes

- Dynamic values in CSS properties must now be wrapped in arrow functions
- Removed dependency on Babel comparison tests
- Unified build and test infrastructure around SWC

### Changed

- Improved handling of unit postfixing and value calculations
- Enhanced error reporting for invalid CSS property expressions

### Fixed

- Fixed handling of negative number literals in CSS values
- Improved handling of mathematical expressions in CSS values

### Migration Guide

- Update all dynamic CSS property values to use arrow functions
- Example: Change `margin: value` to `margin: () => value`
- If using Babel-specific features, refer to the SWC migration guide in the documentation

## 1.2.2

### Added

- Support for negative constants in cross-file imports
- Improved error messages for unsupported export types

### Changed

- Enhanced cross-file constant resolution
- Improved handling of object property paths in imports

### Fixed

- Fixed unary expression handling for negative numbers
- Improved error messages for module resolution failures

## 1.2.1

### Fixed

- Fixed type definitions for styled components using selector interpolation
- Improved type inference for components with nested selectors
- Fixed prop requirements for styled components using selector interpolation

## 1.2.0

### Added

- Support for nested object paths in exported mixins
- Enhanced support for special characters in keyframe names

### Changed

- Improved naming convention for exported mixins with nested paths
- Enhanced cross-file mixin resolution with better path handling

### Fixed

- Fixed handling of special characters in export names
- Improved resolution of nested object exports

## 1.1.4

### Added

- Added contributing guide with comprehensive development setup instructions
- Added detailed debugging instructions and common issues documentation

### Changed

- Updated documentation with clearer contribution guidelines
- Improved project structure documentation

## 1.1.3

### Added

- Support for percentage values in CSS units
- Enhanced math evaluation capabilities

### Changed

- Improved handling of CSS units and calculations
- Better support for dynamic margin and positioning values

### Fixed

- Fixed CSS unit detection for percentage values
- Improved handling of mathematical expressions in CSS values

## 1.1.2

### Fixed

- Fixed member expression chain resolution
- Improved handling of nested property access in imports
- Enhanced cross-file constant resolution

## 1.1.1

### Added

- Support for TypeScript 'as' expressions in styled components
- Improved type casting support

### Fixed

- Fixed handling of type assertions in styled component definitions

## 1.1.0

### Added

- Support for cross-file selectors with type safety
- Enhanced TypeScript type definitions for selectors

### Changed

- Improved handling of cross-file component references
- Enhanced type inference for styled components

## 1.0.4

### Fixed

- Fixed theme prop forwarding in styled components
- Improved prop handling in component composition

## 1.0.3

### Changed

- Updated yak-swc dependency to version 0.4.0
- Improved handling of keyframe animations

### Added

- Support for keyframes in object properties
- Enhanced animation name generation

## 1.0.2

### Changed

- Updated internal property filtering to remove undefined props
- Improved runtime component property handling

### Fixed

- Fixed handling of undefined properties in styled components
- Improved property filtering for DOM elements

## 1.0.1

### Changed

- Improved attribute handling in styled components for better compatibility with styled-components
- Enhanced performance by skipping theme context access when not needed
- Optimized class name and style merging with smarter prop combining
- Refined handling of attrs inheritance in component composition

### Fixed

- Fixed sequence of attrs function execution in component inheritance
- Fixed props deletion and renaming in attrs functions
- Improved class name merging order for better predictability
- Enhanced attribute processing to maintain correct execution order in nested components

### Internal

- Replaced internal `__yak` component marker with Symbol-based identification
- Improved type definitions for better TypeScript support
- Added comprehensive test coverage for attribute handling edge cases
- Restructured internal attribute processing pipeline for better maintainability

## 1.0.0

### Added

- SWC Rust Plugin is now the default compilation method
- Published as version 1.0.0 indicating API stability
- Added cross-file selectors as standard feature (no longer experimental)
- Added streamlined documentation site built with Fumadocs
- Added live playground for testing and experimenting

### Changed

- **BREAKING**: Removed Babel plugin in favor of SWC for better performance
- **BREAKING**: Changed `withYak` default behavior to use SWC plugin
- **BREAKING**: Removed the experimental `crossFileSelectors` flag as this is now standard
- **BREAKING**: Removed experimental feature flags from YakConfigOptions
- **BREAKING**: Updated minimum Node.js version requirement to >=20
- **BREAKING**: Consolidated `withYak` and `withYakSwc` into a single `withYak` export
- Improved package exports configuration for better module compatibility
- Updated documentation with comprehensive guides and examples
- Reduced bundle size by removing Babel dependencies
- Streamlined build process using SWC for all transformations

### Removed

- **BREAKING**: Removed Babel plugin and related configuration options
- **BREAKING**: Removed withYakSwc export (use withYak instead)
- **BREAKING**: Removed support for non-SWC compilation
- Removed experimental feature flags
- Removed playground package in favor of integrated documentation site playground

### Fixed

- Enhanced cross-file CSS resolution with improved module handling
- Improved CSS module resolution and import handling
- Fixed resolution of namespace exports in cross-file constants

### Security

- Dependencies updated to latest stable versions

### Documentation

- Added migration guide from older versions
- Updated documentation with SWC-specific information
- Added examples for all supported features
- Enhanced TypeScript documentation and type definitions

## 0.3.1

### Added

- Enhanced support for namespace exports in cross-file constants
- Added support for object property paths in CSS imports
- Added improved handling of CSS semicolons in imports

### Fixed

- Fixed handling of CSS variables and constants in cross-file imports
- Improved handling of semicolons in constant value imports
- Fixed resolution of namespace exports (e.g. `export * as colors from './constants'`)
- Enhanced support for nested object constant values

### Changed

- Improved constant resolution for object properties in CSS imports
- Better handling of CSS variable imports from constant files

## 0.3.0

### Added

- Added SWC Rust Plugin on npm as `yak-swc` package
- Added comprehensive cross-file testing suite for webpack integration
- Added support for more sophisticated CSS-in-JS patterns across files
- Added improved mixin and selector handling in CSS transforms

### Changed

- Made cross-file selectors a fully supported feature (no longer experimental)
- Enhanced CSS parsing with dedicated parser module written in Rust
- Improved handling of CSS imports and selectors across files
- Updated documentation with SWC plugin information and usage
- Modified constant handling for better cross-file support

### Fixed

- Fixed handling of cross-file mixins and selectors
- Improved CSS module resolution across files
- Fixed issues with nested mixins and selectors
- Enhanced error reporting for invalid CSS patterns

## 0.2.7

### Added

- Added SWC plugin support as an alternative to Babel for significantly faster compilation
- Added Rust-based CSS parser and transformation pipeline
- Added comprehensive test suite for SWC plugin including snapshot tests
- Added benchmarks for extension detection and other optimizations
- Added support for Rust workspace with CSS parser, relative path handling, and SWC plugin crates

### Changed

- Updated dependencies including React to 18.3.1 and Vitest to 2.0.4
- Improved string escaping in CSS output for better standards compliance
- Enhanced CSS module import handling for better cross-file support
- Updated webpack configuration to support SWC plugin integration
- Added build:swc command for Rust-based compilation

### Fixed

- Fixed string escaping in CSS content properties to avoid double escaping
- Fixed handling of escaped characters in CSS values
- Improved CSS parsing reliability with proper string and comment handling
- Fixed CSS output formatting for special characters and units

## 0.2.6

### Added

- Added Vercel deployment workflow for example package
- Added improved debugging capabilities with new experiments.debug option in YakConfigOptions
- Added support for record-type constant imports in CSS (e.g., importing nested objects)

### Changed

- Updated CodSpeed action from v1 to v2
- Updated @codspeed/benchmark.js-plugin to version 3.1.0
- Enhanced CSS parser handling of comments with more robust state tracking
- Improved CSS import encoding for better cross-file selector support
- Updated inline documentation and error messages

### Fixed

- Fixed handling of CSS comments in template literals and selectors
- Improved state tracking for inline and block comments in CSS parsing
- Fixed module import handling in cross-file selectors

## 0.2.5

### Added

- Added MIT license file
- Added package metadata including description, homepage, repository, and keywords
- Added maintainer information
- Added comprehensive documentation for internal modules

### Changed

- Reorganized runtime internals into a single "/internal" export
- Improved CSS variable naming convention to use double underscores
- Enhanced unit postfix handling for better type safety
- Updated imports to use "next-yak/internal" instead of separate runtime internals
- Improved handling of CSS class names for props with $ prefix

### Fixed

- Fixed CSS unit handling with primitive values
- Enhanced type safety in unit postfix helper
- Improved class name generation for components with $ prefixed props

## 0.2.4

### Changed

- Updated pnpm/action-setup from v2 to v4 in GitHub workflows
- Updated pnpm version to 8.6.1 in workflows
- Simplified package.json engine requirements
- Improved CSS box-sizing inheritance in benchmark layouts
- Enhanced error handling in benchmark tests
- Added experiments section to documentation
- Added live playground link to documentation

### Added

- New stackblitz starter kit for easier project initialization
- Added error handling for component rendering in benchmarks
- Added support for CSS module cross-file dependencies

### Fixed

- Fixed loader resolution issues
- Improved CSS module handling in the build process
- Enhanced error handling in the build pipeline
- Fixed box-sizing inheritance in styled layouts

## 0.2.3

### Added

- Support for cross-file selectors through new `experiments.crossFileSelectors` option
- Webpack integration tests for better end-to-end testing coverage
- Improved import resolution for cross-file component references

### Changed

- Updated Babel plugin to support cross-file component targeting
- Enhanced CSS loader to handle module-based selector imports
- Improved error messages for cross-file selector usage

### Fixed

- Fixed CSS module resolution for external component references
- Improved handling of import paths in CSS selectors

## 0.2.2

### Added

- Enhanced type checking for component composition
- New test cases for styled component overriding and merging
- Improved TypeScript type inference for styled components

### Changed

- Updated to TypeScript 5.5.2
- Refined type definitions for CSS interpolation
- Better handling of component props inheritance
- Improved type inference for styled component props

### Fixed

- Type checking issues with component composition
- Props inheritance in nested styled components

## 0.2.1

### Changed

- Added playground link to documentation navigation
- Updated build configuration for better module compatibility
- Removed postcss-nested dependency
- Improved loader resolution for better compatibility

### Fixed

- Module resolution issues in webpack configuration
- CSS loader compatibility with Next.js
- External module dependency handling in tsup configuration

## 0.2.0

### Added

- CSS prop support for more flexible inline styling
- JSX runtime support for better TypeScript integration with CSS prop
- Support for JSX import source in tsconfig.json
- New playground component with live editing capabilities
- Monaco editor integration in the playground

### Changed

- Updated babel plugin to handle CSS prop transformation
- Improved TypeScript definitions for CSS prop support
- Enhanced documentation with CSS prop examples and migration guide
- Restructured internal modules for better code organization
- Added support for merging CSS props with existing className and style props

## 0.1.2

### Fixed

- Scope handling in CSS parser for proper CSS nesting
- Declaration closure boundaries in CSS parsing
- Missing semicolon handling in CSS parser
- Double quote string handling in CSS output

### Changed

- Added PURE annotation comments for better tree-shaking in production builds
- Improved TypeScript types and imports for babel plugin
- Updated README with latest PR references

## 0.1.1

### Added

- Added pure annotation (`/*#__PURE__*/`) to yak components for better tree-shaking
- Added prettier formatting configuration and scripts

### Changed

- Improved code formatting consistency across the codebase
- Enhanced build workflow to ensure proper build order before tests

## 0.1.0

### Added

- New CSS parser for better handling of incomplete CSS and nested selectors
- CSS-to-string converter for more consistent CSS output
- Development mode support for more readable class names

### Changed

- Completely refactored the CSS processing pipeline
- Improved CSS class name generation for better clarity and debugging
- Enhanced handling of nested selectors and at-rules
- Better support for CSS comments and string literals
- More reliable handling of escaped characters in CSS
- Restructured internal API for better maintainability
- Improved test coverage with more comprehensive test cases

### Fixed

- Fixed issues with CSS nesting and scope handling
- Fixed handling of empty declarations in CSS
- Fixed multiline string and comment parsing in CSS

## 0.0.3

### Changed

- Modernized build system and file structure
- Migrated loaders to TypeScript
- Improved code organization with better file separation
- Enhanced build configuration using tsup

## 0.0.3

### Changed

- Simplified build system by consolidating all build tasks into tsup config
- Improved package file organization and structure

## 0.0.3

### Added

- Support for ESM imports in Next.js configuration
- Added proper import/require support for withYak

### Changed

- Updated documentation with ESM configuration examples
- Improved Next.js plugin compatibility

## 0.0.3

### Changed

- Improved theme handling in styled components
- Better handling of theme props in component inheritance
- Enhanced prop filtering for styled components

### Fixed

- Fixed theme inheritance in nested styled components
- Resolved issues with prop forwarding in styled components

## 0.0.3

### Changed

- Enhanced theme handling in styled components and attrs
- Improved prop filtering and forwarding behavior
- Better handling of theme context in component hierarchy

### Fixed

- Fixed theme access in attrs components
- Resolved prop forwarding issues with $-prefixed props

## 0.0.3

### Added

- Support for automatic CSS unit detection in expressions
- Added runtime helpers for unit postfixing
- Enhanced CSS unit handling in arrow functions

### Changed

- Improved handling of CSS units in dynamic values
- Better support for complex expressions with units

## 0.0.3

### Fixed

- Fixed module resolution issue in tsloader
- Improved loader compatibility

## 0.0.3

### Added

- Support for array-like constant access
- Enhanced support for complex property paths in constants

### Changed

- Improved constant resolution for nested properties
- Better handling of CSS variable generation
- Updated documentation with better examples

### Fixed

- Fixed class name generation for components
- Improved handling of themed components

## 0.0.2

### Added

- Documentation site using Vocs
- Support for bracket notation in const imports (e.g., queries["sm"])

### Changed

- Enhanced CSS constant handling with bracket notation support
- Improved documentation with new comprehensive guides and examples

### Fixed

- Issues with constant property access in CSS-in-JS expressions

## 0.0.2

### Added

- Support for detecting and inlining constant values in CSS
- Better handling of static string and number literals

### Changed

- Improved validation of runtime values in CSS
- Better error messages for constant usage

## 0.0.2

### Added

- New validation system for runtime values in CSS expressions
- More detailed error messages for potential runtime constant misuse

### Fixed

- Issues with using top-level constants as dynamic values

## 0.0.2

### Added

- Support for static CSS literals in .yak files via next-yak/static
- New mixin system for build-time constants

### Changed

- Updated documentation with new examples and videos
- Improved build and test scripts

## 0.0.2

### Added

- Better CSS name generation for conditional styles
- Support for deriving CSS class names from expressions

### Changed

- Improved handling of nested CSS expressions
- Enhanced condition parsing for CSS literals

## 0.0.2

### Changed

- Improved CSS class naming for dynamic styles
- Enhanced handling of nested CSS literals

### Fixed

- Issues with class name generation for conditional styles
- Problems with nested CSS expressions

## 0.0.2

### Added

- New error messages for mixin usage in nested selectors
- Better validation of dynamic selectors

### Changed

- Updated documentation with new examples
- Improved error handling for nested CSS

## 0.0.2

### Added

- Support for nesting CSS literals
- Improved handling of complex CSS expressions

### Changed

- Enhanced CSS class name generation
- Better handling of nested styles and selectors

## 0.0.2

### Added

- Validation for dynamic selectors
- Better error messages for invalid CSS usage

### Fixed

- Issues with dynamic selector handling
- Problems with nested CSS selectors

## 0.0.1

### Added

- Support for nested CSS selectors
- New classifier for CSS expressions

### Changed

- Improved handling of CSS variables
- Better parsing of CSS expressions

## 0.0.1

### Added

- Improved class name generation to be more descriptive and predictable based on component names

### Changed

- Modified class name format to use component names as prefixes (e.g., `Button_0` instead of `yak_0`)
- Generic type improvements for TypeScript types

### Fixed

- Component targeting issues for styled components without styles

## 0.0.1

### Added

- Support for targeting components directly in CSS using template literals
- Support for CodSpeed benchmarks

### Fixed

- Improved support for CSS nesting

## 0.0.1

### Added

- Typescript improvements for better type inference
- GitHub Actions workflow for automated testing

### Changed

- Updated Node.js requirement to >= 20

## 0.0.1

### Added

- Support for forwardRef in styled components
- Support for attrs API similar to styled-components
- Component references in CSS selectors

## 0.0.1

### Added

- Theme context provider with server component support
- Improved TypeScript type definitions

### Changed

- Restructured exports for better module compatibility

## 0.0.1

### Added

- Theme context support
- Better package exports configuration

### Changed

- Modified build system to support CJS and ESM

## 0.0.9

### Added

- Support for ESM and CommonJS module formats
- Improved build system using tsup

## 0.0.8

### Added

- Support for keyframes animations
- Improved class name handling
- Support for conditional styles with atoms API

### Fixed

- Class name merging issues
- Ref forwarding bugs

## 0.0.6

### Added

- Support for atomic CSS (Tailwind-like utility classes)
- Example stackblitz project
- Support for styled components inheritance

### Changed

- Better documentation with examples
- Improved styled API

## 0.0.5

### Features

- Basic CSS-in-JS functionality
- Next.js integration
- Static CSS extraction
- Dynamic styles with CSS variables
- Basic styled components API
