---
"@yak/solid": patch
---

Fixes a bug where styled components rendered nothing on the server with Solid 2.0, and a styled `<select value="b">` did not mark the matching `<option>` as `selected`
