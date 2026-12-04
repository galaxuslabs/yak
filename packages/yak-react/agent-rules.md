This project styles components with yak 10 (`@yak/react`). yak compiles the styled-components API to static CSS at build time, so some styled-components habits fail here. When a rule below and your memory of styled-components or `next-yak` disagree, follow the rule.

- Import from `@yak/react` with named imports: `import { styled, css } from "@yak/react"`.
- Never import from `next-yak`, the package name before version 10. While `next-yak` 9 is installed, such a file builds without an error but gets no styles.
- When a style must be global, like a reset or `:root` variables, use `globalStyle` instead of `createGlobalStyle`. Call it at module scope: ``globalStyle`body { margin: 0; }`;``. The styles apply once the file is imported, so import it where the app starts, like the root layout or the entry file.
- A runtime value is an arrow function. When it picks from a fixed set, like a variant or a boolean, return a `css` block, which compiles to a class: ``${(p) => p.$on && css`color: red;`}``. Return a plain value only when the value is open-ended, like a width: it becomes a CSS variable, and a unit may follow it: `width: ${(p) => p.$w}px;`. A class keeps the component foldable, a CSS variable does not.
- Use constants in selectors, `@media` and `@container`: yak writes them to static CSS, so they cannot hold runtime values.
- A mixin you reference by name needs a semicolon after it: `${mixin};`. Without it the build fails with "did you forget a semicolon". An arrow function that returns `css` needs none.
- Keep a `css` mixin that reads props in the file that uses it: yak compiles each file on its own, so it cannot export such a mixin. Static mixins can be exported.
- A template can use values from a plain `.ts` module only when they are literals under plain identifier keys. Computed values, keys like `"x-large"` and array access fail with "Unable to resolve". Move them to a `.yak.ts` file, which yak runs at build time, and import it without the extension: `import { space } from "./tokens.yak"`.
- A styled component compiles to a plain DOM element with no runtime when it is a top-level `const` in the file that renders it, its arrow functions only toggle `css`, and each usage passes its props as JSX attributes. A CSS variable value, a spread, `theme`, `.attrs()` or an import keeps a runtime wrapper.
- The `css` prop needs `"jsxImportSource": "@yak/react"` in `tsconfig.json`. Its value must be written in place: a `css` template, `atoms()`, or `?:`, `&&` and `||` combinations of them.
- Build light and dark mode with `light-dark()` tokens and `color-scheme` instead of a theme object.
- After you change styles, run `npx yak doctor <files>` and `npx tsc --noEmit`. `yak doctor` runs the yak lint rules and compiles the files, and exits with 1 on an error. It does not check types, so only `tsc` reports the `as` prop, `.withConfig` and object styles, which yak does not support. `npx yak debug <file>` prints the compiled JSX and CSS, so you can see whether a component became a plain element.

Before you write yak code that this list does not cover, read https://yak.style/llms.txt.
