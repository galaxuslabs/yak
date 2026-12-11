---
"@yak/swc": patch
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where a folded usage like `<Card className="mine" />` rendered `class="yB mine"` while the same component without folding rendered `class="mine yB"`, both now put your class first
