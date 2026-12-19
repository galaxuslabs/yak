---
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where a nested `css` lost its styles when a condition inside it was an empty string: ``const Box = styled.div<{ $open?: boolean; $label?: string }>`${({ $open, $label = "" }) => { const text = $label.trim(); return $open && css`color: green; ${text && css`font-weight: bold;`}`; }}` `` now sets `color: green` for `<Box $open $label="" />`
