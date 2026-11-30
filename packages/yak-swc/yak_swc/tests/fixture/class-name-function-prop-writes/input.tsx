import { css, styled } from "@yak/react";

// a write to a prop stops the fold, see `fail_for_write`
// both functions read the same prop
const Shared = styled.p<{ $n: number }>`
  left: ${({ $n }) => $n++}px;
  top: ${({ $n }) => $n}px;
`;

const Member = styled.p<{ $n: number }>`
  ${(p) => p.$n-- > 0 && css`color: red;`}
`;

const Delete = styled.p<{ $n?: number }>`
  ${(p) => delete p.$n && css`color: red;`}
`;

const Parens = styled.p<{ $n: number }>`
  ${({ $n }) => (($n) = 1) && css`color: red;`}
`;

const Pattern = styled.p<{ $n: number }>`
  ${(p) => [1].map(() => ([p.$n] = [2])) && css`color: red;`}
`;

// folds: the inner `$n` is the parameter of the inner arrow function
const Shadowed = styled.p<{ $n: number }>`
  ${({ $n }) => $n > 0 && [1].map(($n) => $n++)[0] > 0 && css`color: red;`}
`;

// folds: `$n.count` is a property of the value and not the prop
const Property = styled.p<{ $n: { count: number } }>`
  ${({ $n }) => $n.count++ > 0 && css`color: red;`}
`;

export const usages = (
  <>
    <Shared $n={3} />
    <Member $n={1} />
    <Delete $n={1} />
    <Parens $n={1} />
    <Pattern $n={1} />
    <Shadowed $n={1} />
    <Property $n={{ count: 1 }} />
  </>
);
