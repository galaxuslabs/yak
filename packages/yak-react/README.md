# @yak/react

![A yak Riding on a rusty SWC Rocket](https://github.com/user-attachments/assets/72494b1c-db1a-4ff7-bd6f-2ed3535fb126)

[![@yak/react version](https://npmx.dev/api/registry/badge/version/@yak/react)](https://npmx.dev/package/@yak/react)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/galaxuslabs/yak/blob/main/LICENSE)

**@yak/react** is [yak](https://yak.style/) for React: zero-runtime CSS-in-JS with styled-components syntax. A Rust SWC plugin compiles your styles to plain CSS files at build time, so it works with React Server Components and ships no styling runtime to the browser.

Works with **Next.js** (webpack and Turbopack), **Vite** 7+ (including Vite 8 with Rolldown), **Rsbuild** 2+ and **Storybook**. Any Vite-based framework works too, including react-router and TanStack Start.

> **Formerly next-yak.** Versions before 10 stay on npm as [`next-yak`](https://www.npmjs.com/package/next-yak). Run `npx next-yak migrate` to switch, and see the [migration guide](https://yak.style/docs/migration-from-next-yak) for the details.

> **For AI coding agents.** yak differs from styled-components in ways that agents get wrong. Read [`agent-rules.md`](./agent-rules.md) in this package before you write styles: it lists those rules for the installed version. The [AI agents page](https://yak.style/docs/ai) explains how to add them to `AGENTS.md`.

yak runs in production at [Digitec Galaxus](https://www.galaxus.ch), the largest e-commerce platform in Switzerland, across thousands of styled components.

## Features

- **Build-time CSS**: styles become plain CSS files at compile time, and the bundler's own CSS pipeline handles them
- **React Server Components**: works in Server and Client Components alike
- **Next.js, Vite and Rsbuild**: Next.js with webpack or Turbopack, Vite 7+ (react-router, TanStack Start, ...), Rsbuild 2+ and Storybook
- **Cross-file imports**: import constants, mixins and selectors from `.yak` files and other modules
- **Standard CSS**: nesting, keyframes and media queries as you write them in a stylesheet
- **Atomic CSS**: mixes with utility classes from Tailwind and similar frameworks
- **TypeScript first**: typed props, theme and cross-file selectors
- **Small runtime**: it only swaps class names and CSS variables based on props
- **Few dependencies**: [![direct dependencies of @yak/react](https://npmx.dev/api/registry/badge/dependencies/@yak/react)](https://npmx.dev/package/@yak/react), all of them build-time tools

## Documentation

Full documentation, guides, and a live playground are available at **[yak.style](https://yak.style/)**.

- [Getting Started (Next.js)](https://yak.style/docs/getting-started)
- [Vite Setup](https://yak.style/docs/vite)
- [Rsbuild Setup](https://yak.style/docs/rsbuild)
- [Storybook Setup](https://yak.style/docs/storybook)
- [Migration from next-yak](https://yak.style/docs/migration-from-next-yak)
- [Migration from styled-components](https://yak.style/docs/migration-from-styled-components)
- [API reference](https://yak.style/docs/api)
- [Features](https://yak.style/docs/features)
- [Playground](https://yak.style/playground)

## Compatibility

| Version | Next.js   | Vite     | Rsbuild | React | swc_core |
| ------- | --------- | -------- | ------- | ----- | -------- |
| 10.x    | >= 16.4.0 | >= 7.0.0 | >= 2.0  | 19.x  | 79.0.0   |

For older versions, see the [`next-yak` compatibility table](https://github.com/galaxuslabs/yak#compatibility).

## Installation

```bash
npm install @yak/react
```

## Quick Start

### Next.js

```js
// next.config.ts
import { withYak } from "@yak/react/withYak";

export default withYak({
  // your next.js config
});
```

### Vite

```js
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { viteYak } from "@yak/react/vite";

export default defineConfig({
  plugins: [viteYak(), react()],
});
```

### Rsbuild

```js
// rsbuild.config.ts
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginYak } from "@yak/react/rsbuild";

export default defineConfig({
  plugins: [pluginReact(), pluginYak()],
});
```

### Usage

```jsx
import { styled } from "@yak/react";

const Button = styled.button`
  background: #bf4f74;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 4px;
`;
```

### Debugging

When the styles don't look right, `npx @yak/cli debug src/Button.tsx` prints the JSX and CSS that yak compiles the file
to, and `npx @yak/cli doctor src/Button.tsx` checks it with the yak lint rules and compiles it. Without a terminal both
print plain text that coding agents can read. See the [CLI docs](https://yak.style/docs/cli).

### Jest

`@yak/react` is ESM only. With `next/jest`, add it to `transpilePackages` in your Next.js config, so that Jest can load it:

```js
// next.config.mjs
const nextConfig = {
  transpilePackages: ["@yak/react"],
};
```

## License

**@yak/react** is licensed under the [MIT License](https://github.com/galaxuslabs/yak/blob/main/packages/yak-react/LICENSE).

## Contributing

Contributions are welcome! The [contributing guide](https://github.com/galaxuslabs/yak/blob/main/CONTRIBUTION.md) helps you get started.
