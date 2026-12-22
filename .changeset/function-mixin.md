---
"@yak/swc": patch
"@yak/react": patch
"@yak/solid": patch
---

Fixes a bug where a mixin declared inside a function, like a component, added no styles: ``const Card = ({ active }) => { const highlight = css`color: red;`; return <div css={css`${() => active && highlight}`} /> }`` now fails the build and asks you to move the mixin to the top level of the file
