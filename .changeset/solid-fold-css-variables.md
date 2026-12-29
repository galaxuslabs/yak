---
"@yak/solid": patch
"@yak/swc": patch
---

In Solid, a component or `css` prop with a dynamic value like `left: ${({ $x }) => $x}px` now compiles to a plain element
