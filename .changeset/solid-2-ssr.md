---
"@yak/solid": patch
---

Fixes a bug where styled components rendered nothing on the server with Solid 2.0, and a styled `<select value="b">` did not mark the matching `<option>` as `selected`

Fixes a bug where the server output of a styled element differed from Solid's: a router link had no `aria-current`, `<Input defaultValue="a" />` printed no `value`, and lowercase handlers like `onclick="..."` were dropped
