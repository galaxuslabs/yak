---
"@yak/react": patch
"@yak/swc": patch
---

Fixes a bug where `foldStatic` let `type={type}` override a wrapped button default: `const Button = (props: ComponentProps<"button">) => <button type="button" {...props} />` now keeps `type="button"` when `type` is undefined
