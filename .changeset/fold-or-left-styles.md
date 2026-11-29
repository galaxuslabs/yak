---
"@yak/react": patch
"@yak/solid": patch
"@yak/swc": patch
---

Fixes a bug where a component lost the styles on the left side of `||`: ``const Button = styled.button<{ $primary?: boolean }>`${({ $primary }) => ($primary && css`color: red;`) || css`color: blue;`}` `` now sets `color: red` for `<Button $primary />`
