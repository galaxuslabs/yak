---
"@yak/swc": patch
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where a component lost its default `className` when its `css` prop was a falsy condition: ``const Button = ({ className = "button" }) => <button className={className} />`` now keeps `className="button"` for ``<Button css={false && css`color: red;`} />``
