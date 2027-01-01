import { css, styled } from "@yak/react";

// error: a mixin that a component declares
const Card = ({ active }: { active: boolean }) => {
  const highlight = css`
    color: red;
  `;
  return <div css={css`${() => active && highlight};`} />;
};

// error: the mixin is declared after the function that uses it
const Late = ({ active }: { active: boolean }) => {
  const render = () => <div css={css`${() => active && highlight};`} />;
  const highlight = css`
    color: blue;
  `;
  return render();
};

// error: a function that returns a mixin
const getStyles = () => {
  return css`
    color: green;
  `;
};

// error: a mixin for a styled component that a function creates
function createBox() {
  const padded = css`
    padding: 4px;
  `;
  return styled.div`
    ${({ $padded }) => $padded && padded};
  `;
}

// allowed: a mixin at the top level
const outlined = css`
  outline: 1px solid;
`;

// allowed: a css prop inside a component
const Inline = ({ active }: { active: boolean }) => (
  <div
    css={css`
      color: red;
      ${() => active && outlined};
    `}
  />
);
