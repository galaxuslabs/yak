This project styles components with yak (`@yak/react`), which compiles the styled-components API to static CSS at build time. When a rule below and your memory of styled-components or `next-yak` disagree, follow the rule.

- Import from `@yak/react` with named imports: `import { styled, css } from "@yak/react"`. Never import from `next-yak`, the old package name: while `next-yak` 9 is installed, such a file builds but gets no styles.
- yak needs its bundler plugin: `withYak` from `@yak/react/withYak` for Next.js, `viteYak` from `@yak/react/vite` for Vite, `pluginYak` from `@yak/react/rsbuild` for Rsbuild. Without it the app renders without styles. Run the app build after you change it.
- For global styles, call `globalStyle` at module scope instead of `createGlobalStyle`: ``globalStyle`body { margin: 0; }`;``. Import that file where the app starts.
- When an arrow function picks from a fixed set, like a variant or a boolean, return a `css` block: yak extracts it to a static class at build time, so at runtime only the class name switches: ``${(p) => p.$on && css`color: red;`}``. Return a plain value only when it is open-ended, like a width. It becomes a CSS variable, and a unit may follow it: `width: ${(p) => p.$w}px;`.
- yak compiles a styled component to a plain DOM element when it is a top-level `const` in the file that renders it and its arrow functions only toggle `css` blocks. A CSS variable, a props spread, `theme` or `.attrs()` keeps a runtime wrapper.
- Prefix props that only style a component with `$`, like `$active`. yak passes them on only to other yak components, so DOM elements and non-yak components never receive them.
- Selectors, `@media` and `@container` take constants only, never arrow functions.
- yak writes nested selectors as native CSS nesting, so the browser's rules apply: start a nested selector with `&` unless it is a descendant selector like `.icon {}`: `&:hover`, `&.active`, `& > span`. A bare `:hover {}` means `& :hover` and matches hovered descendants.
- A mixin is a `css` block in a constant. Put a semicolon after it: `${mixin};`.
- Export only static mixins. A mixin that reads props must stay in the file that uses it.
- A value imported from a plain `.ts` file must be a literal under plain identifier keys. Move computed values, keys like `"x-large"` and array access like `list[1]` to a `.yak.ts` file, which yak runs at build time: `import { space } from "./tokens.yak"`. A `.yak.ts` file holds values only, no JSX.
- The `css` prop needs `"jsxImportSource": "@yak/react"` in the tsconfig. Write its value in place: a `css` block, `atoms()`, or `?:`, `&&` and `||` combinations of them.
- Build light and dark mode with `light-dark()` tokens and `color-scheme` instead of a theme object.
- To hunt a bug, check performance or review code for best practices, run `npx @yak/cli doctor <files>`, which lints and compiles the files, and `npx @yak/cli debug <file>`, which prints the compiled JSX and CSS and shows whether a component became a plain element.

For anything these rules do not cover, read https://yak.style/llms.txt, which describes the latest version of yak.
