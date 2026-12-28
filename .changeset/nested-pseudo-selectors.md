---
"@yak/eslint-plugin": patch
---

Fixes a bug where `@yak/css-nesting-operator` missed a `:hover` without `&` inside another rule, like ``styled.div`& > button { :hover { color: red; } }` ``, and reported `> li { color: red; }`, which works without `&`
