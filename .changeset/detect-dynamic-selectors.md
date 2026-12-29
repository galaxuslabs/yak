---
"@yak/swc": patch
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where dynamic values in selectors like `.child:${({ $state }) => $state}` or `[data-state=${({ $state }) => $state}]` compiled to invalid CSS instead of reporting an error
