---
"@yak/react": patch
"@yak/solid": patch
"@yak/swc": patch
---

Fixes a bug where the build error for returning a call in a style did not explain how to keep a call made for side effects, such as logging, without returning its result
