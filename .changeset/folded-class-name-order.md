---
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where `<Card className="mine" />` rendered `yCard mine` when folded and `mine yCard` at runtime, the `className` now always comes last, so exact DOM snapshots need an update
