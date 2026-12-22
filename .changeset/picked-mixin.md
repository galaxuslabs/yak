---
"@yak/swc": patch
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where a mixin picked from an object, like `${({ $variant }) => variants[$variant]}`, added no styles, the build now fails and asks you to name every mixin with a ternary or a `switch`
