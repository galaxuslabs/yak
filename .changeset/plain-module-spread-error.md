---
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where a value behind an object spread or a quoted key in a plain `.ts` file, like `export const space = { "2xs": "2px" }`, only failed with "path not found", the error now names the cause and points to `.yak.ts` files
