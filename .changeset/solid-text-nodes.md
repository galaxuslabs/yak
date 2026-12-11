---
"@yak/solid": patch
---

Fixes a bug where the server HTML of a styled element joined neighboring texts into one text node: `<Button $color="red">Buy {count()}</Button>` with ``const Button = styled.button`color: ${({ $color }) => $color};` `` now keeps `Buy ` and the count apart, like a plain `<button>`
