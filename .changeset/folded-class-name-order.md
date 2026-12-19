---
"@yak/swc": patch
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where the order of class names changed between a folded and a runtime render, now your `className` comes first and the class of `styled(Card)` comes before the class of `Card`, like `<Fancy className="mine" />` renders `class="mine yFancy yCard"`
