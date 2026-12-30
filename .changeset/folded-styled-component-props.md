---
"@yak/react": patch
"@yak/solid": patch
"@yak/swc": patch
---

Fixes a bug where `foldStatic` forwarded `$` props to a plain React component wrapped with `styled()`: `<Card $open />` now drops `$open` before a same-file `Card`, like the runtime does, and still passes it to a nested yak component
