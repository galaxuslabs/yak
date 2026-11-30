import { styled, css } from "@yak/react";

// The fold turns the value of a function without a unit into text like the
// unfolded runtime does: `` `${$color}` `` with `minify` and
// `__yak_cssValue($color, "")` without it, which throws in development. A
// direct value in a nested `css` is `` `${$color}` `` in both, because the
// unfolded runtime checks only functions. A value with a unit or a minus
// keeps the `__yak_cssValue` call it has.
export const WithoutUnit = styled.div<{ $color?: string }>`
  color: ${({ $color }) => $color};
`;

export const WithoutUnitBlockBody = styled.div<{ $on?: boolean }>`
  z-index: ${({ $on }) => {
    if ($on) return 2;
  }};
`;

// a function in a nested `css` literal
export const NestedWithoutUnit = styled.div<{ $on?: boolean; $color?: string }>`
  ${({ $on, $color }) =>
    $on &&
    css`
      color: ${() => $color};
    `}
`;

// a direct value in a nested `css` literal, which can be `undefined` or `false`
export const NestedDirectAnd = styled.div<{ $on?: boolean; $error?: boolean }>`
  ${({ $on, $error }) =>
    $on &&
    css`
      outline: ${$error && "4px solid red"};
    `}
`;

export const NestedDirectTernary = styled.div<{ $on?: boolean; $color?: string }>`
  ${({ $on, $color }) =>
    $on &&
    css`
      color: ${$color ? $color : undefined};
    `}
`;

export const NestedDirectOptionalChain = styled.div<{ $on?: boolean; $box?: { bg?: string } }>`
  ${({ $on, $box }) =>
    $on &&
    css`
      background: ${$box?.bg};
    `}
`;

export const WithUnit = styled.div<{ $w?: number }>`
  width: ${({ $w }) => $w}px;
`;

export const MinusWithoutUnit = styled.div<{ $z?: number }>`
  z-index: -${({ $z }) => $z};
`;

// stays unfolded: a `let` keeps the folder from turning the block body into
// one expression, so the runtime writes `String(value)`
export const Unfolded = styled.div<{ $w?: number }>`
  width: ${({ $w }) => {
    let w = $w;
    return w;
  }};
`;
