---
"@yak/swc": patch
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where a style function that changes a prop rendered wrong styles, changed the variable passed to the prop or broke the build: ``const Box = styled.div<{ $n: number }>`left: ${({ $n }) => $n++}px; top: ${({ $n }) => $n}px;` `` now sets `left` and `top` to `3px` for `$n={3}`
