---
"@yak/react": patch
"@yak/solid": patch
"@yak/swc": patch
---

Fixes a bug where a `styled(Icon)` component rendered the wrong component when a parameter or local at its usage was also named `Icon`, like `<GreenIcon />` inside `function Row({ Icon }) {}`
