---
"@yak/swc": patch
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where the mixins and components of a default exported object could not be used in another file: ``const variants = { primary: css`color: red;` }; export default variants`` now works like a named export
