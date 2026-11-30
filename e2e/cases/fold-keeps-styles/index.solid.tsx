import { atoms, css, styled } from "@yak/solid";

// Each component sets `width`, and `data-expect` says which width must come out. Each usage renders
// in two forms with the same props. With plain props, the usage folds to a plain element. With a
// spread, the component stays. On React it runs its folded function, on Solid the functions as
// written. A component with a CSS value, with `attrs` or with a condition on top of another component
// stays in both forms.

// The `0` must not become part of the class name.
const And = styled.div<{ $n: number | string }>`
  width: 10px;
  ${({ $n }) =>
    $n &&
    css`
      width: 20px;
    `}
`;

// The styles must apply for a falsy left side, and not for a truthy one. The cast is for TypeScript,
// which allows no `true` as a return value.
const Or = styled.div<{ $off?: boolean }>`
  width: 10px;
  ${({ $off }) =>
    ($off as false) ||
    css`
      width: 20px;
    `}
`;

// The inner ternary must stay in the second branch of the outer one.
const Ternary = styled.div<{ $a?: boolean; $b?: boolean }>`
  ${({ $a, $b }) =>
    $a
      ? css`
          width: 10px;
        `
      : $b
        ? css`
            width: 20px;
          `
        : css`
            width: 30px;
          `}
`;

// The `else` branch must not get lost.
const Else = styled.div<{ $a?: boolean }>`
  width: 10px;
  ${({ $a }) => {
    if ($a) {
      return css`
        width: 20px;
      `;
    } else {
      return css`
        width: 30px;
      `;
    }
  }}
`;

// A path that leaves the guard block goes on after it, but an empty `return` ends the function.
const Guard = styled.div<{ $a?: boolean; $b?: boolean; $c?: boolean }>`
  width: 10px;
  ${({ $a, $b, $c }) => {
    if ($a) {
      if ($b) {
        return css`
          width: 20px;
        `;
      }
      if ($c) return;
    }
    if ($b) {
      return css`
        width: 30px;
      `;
    }
    return css`
      width: 40px;
    `;
  }}
`;

// Both values of a grouped case must reach the styles of the group.
const SwitchGroup = styled.div<{ $size: "s" | "m" | "l" }>`
  ${({ $size }) => {
    switch ($size) {
      case "s":
      case "m":
        return css`
          width: 10px;
        `;
      default:
        return css`
          width: 20px;
        `;
    }
  }}
`;

// A last case that does not return must go on after the `switch`.
const SwitchOpen = styled.div<{ $size: "s" | "l"; $on?: boolean }>`
  ${({ $size, $on }) => {
    switch ($size) {
      case "s":
        return css`
          width: 10px;
        `;
      case "l":
        if ($on) {
          return css`
            width: 20px;
          `;
        }
    }
    return css`
      width: 30px;
    `;
  }}
`;

// The inner `on` is another constant than the outer `on`.
const Const = styled.div<{ $a?: boolean; $b?: boolean; $c?: boolean }>`
  width: 10px;
  ${({ $a, $b, $c }) => {
    const on = $a;
    if ($b) {
      const on = $c;
      if (on) {
        return css`
          width: 20px;
        `;
      }
    }
    if (on) {
      return css`
        width: 30px;
      `;
    }
  }}
`;

// The local name `a` stands for `$a` in one function and for `$b` in the other.
const TwoNames = styled.div<{ $a?: boolean; $b?: boolean }>`
  width: 10px;
  ${({ $a: a }) =>
    a &&
    css`
      width: 20px;
    `}
  ${({ $a: b, $b: a }) =>
    a &&
    !b &&
    css`
      width: 30px;
    `}
`;

// Each function has its own default for the same prop. With `l`, both apply and the later one wins.
const TwoDefaults = styled.div<{ $size?: "s" | "l" }>`
  width: 10px;
  ${({ $size = "l" }) =>
    $size === "l" &&
    css`
      width: 20px;
    `}
  ${({ $size = "s" }) =>
    $size === "l" &&
    css`
      width: 30px;
    `}
`;

// The default replaces `undefined` but not `null`.
const NullDefault = styled.div<{ $on?: boolean | null }>`
  width: 10px;
  ${({ $on = true }) =>
    $on &&
    css`
      width: 20px;
    `}
`;

// `style` is this constant and not the style object of the folded function.
const style = { width: 10 };
const StyleName = styled.div<{ $n: number }>`
  width: ${({ $n }) => style.width * $n}px;
`;

// `$size` in the second function is this constant and not the prop.
const $size = 3;
const PropName = styled.div<{ $size: number }>`
  width: 10px;
  ${({ $size }) =>
    $size === 1 &&
    css`
      width: 20px;
    `}
  ${({ $size: size }) =>
    size === 2 &&
    $size === 3 &&
    css`
      width: 30px;
    `}
`;

// `props.$box.$on` is another value than the prop `$on`.
const PropsObject = styled.div<{ $box: { $on?: boolean }; $on?: boolean }>`
  width: 10px;
  ${(props) =>
    props.$box.$on &&
    css`
      width: 20px;
    `}
  ${(props) =>
    props.$on &&
    css`
      width: 30px;
    `}
`;

// The inner condition counts only when the outer one is true.
const Nested = styled.div<{ $a?: boolean; $b?: boolean }>`
  width: 10px;
  ${({ $a, $b }) =>
    $a &&
    css`
      width: 20px;
      ${
        $b &&
        css`
          width: 30px;
        `
      }
    `}
`;

// The second class name applies only when its condition is true.
const Atoms = styled.div<{ $on?: boolean }>`
  ${({ $on }) => atoms("w-20", $on && "w-30")}
`;

// `0` gets a unit like any other number: `calc(10px + 0)` is no valid width.
const Unit = styled.div<{ $n: number }>`
  width: calc(10px + ${({ $n }) => $n}px);
`;

// The minus before the value must not get lost.
const Minus = styled.div<{ $n: number }>`
  width: -${({ $n }) => $n}px;
`;

// The CSS value of the mixin must reach the element when the condition is true.
const sized = css<{ $n: number }>`
  width: ${({ $n }) => $n}px;
`;
const Mixin = styled.div<{ $on?: boolean; $n: number }>`
  width: 10px;
  ${({ $on }) => $on && sized}
`;

// The usage folds to `Base`, which still needs the prop.
const Base = styled.div<{ $on?: boolean }>`
  width: 10px;
  ${({ $on }) =>
    $on &&
    css`
      width: 20px;
    `}
`;
const StaticExtended = styled(Base)`
  height: 10px;
`;

// The function must read the value that `attrs` returns.
const Attrs = styled.div.attrs<{ $size: "s" | "l"; $on?: boolean }>(({ $size }) => ({
  $on: $size === "l",
}))`
  width: 10px;
  ${({ $on }) =>
    $on &&
    css`
      width: 20px;
    `}
`;

// The function must read the value that the `attrs` of the base returns, and the condition of the
// base must still apply.
const Extended = styled(Attrs)<{ $big?: boolean }>`
  ${({ $on, $big }) =>
    $on &&
    $big &&
    css`
      width: 30px;
    `}
`;

export default function App() {
  return (
    <>
      <style>{`
        .w-20 { width: 20px; }
        .w-30 { width: 30px; }
      `}</style>
      <And title="And 0" data-expect="10px" $n={0} />
      <And title="And 0 spread" data-expect="10px" {...{ $n: 0 }} />
      <And title="And empty text" data-expect="10px" $n={""} />
      <And title="And empty text spread" data-expect="10px" {...{ $n: "" }} />
      <And title="And 1" data-expect="20px" $n={1} />
      <And title="And 1 spread" data-expect="20px" {...{ $n: 1 }} />
      <Or title="Or true" data-expect="10px" $off />
      <Or title="Or true spread" data-expect="10px" {...{ $off: true }} />
      <Or title="Or false" data-expect="20px" $off={false} />
      <Or title="Or false spread" data-expect="20px" {...{ $off: false }} />
      <Ternary title="Ternary a b" data-expect="10px" $a $b />
      <Ternary title="Ternary a b spread" data-expect="10px" {...{ $a: true, $b: true }} />
      <Ternary title="Ternary b" data-expect="20px" $b />
      <Ternary title="Ternary b spread" data-expect="20px" {...{ $b: true }} />
      <Ternary title="Ternary neither" data-expect="30px" />
      <Ternary title="Ternary neither spread" data-expect="30px" {...{}} />
      <Else title="Else a" data-expect="20px" $a />
      <Else title="Else a spread" data-expect="20px" {...{ $a: true }} />
      <Else title="Else not a" data-expect="30px" />
      <Else title="Else not a spread" data-expect="30px" {...{}} />
      <Guard title="Guard a b" data-expect="20px" $a $b />
      <Guard title="Guard a b spread" data-expect="20px" {...{ $a: true, $b: true }} />
      <Guard title="Guard a c" data-expect="10px" $a $c />
      <Guard title="Guard a c spread" data-expect="10px" {...{ $a: true, $c: true }} />
      <Guard title="Guard a" data-expect="40px" $a />
      <Guard title="Guard a spread" data-expect="40px" {...{ $a: true }} />
      <Guard title="Guard b" data-expect="30px" $b />
      <Guard title="Guard b spread" data-expect="30px" {...{ $b: true }} />
      <SwitchGroup title="SwitchGroup s" data-expect="10px" $size="s" />
      <SwitchGroup title="SwitchGroup s spread" data-expect="10px" {...{ $size: "s" as const }} />
      <SwitchGroup title="SwitchGroup m" data-expect="10px" $size="m" />
      <SwitchGroup title="SwitchGroup m spread" data-expect="10px" {...{ $size: "m" as const }} />
      <SwitchGroup title="SwitchGroup l" data-expect="20px" $size="l" />
      <SwitchGroup title="SwitchGroup l spread" data-expect="20px" {...{ $size: "l" as const }} />
      <SwitchOpen title="SwitchOpen s" data-expect="10px" $size="s" />
      <SwitchOpen title="SwitchOpen s spread" data-expect="10px" {...{ $size: "s" as const }} />
      <SwitchOpen title="SwitchOpen l on" data-expect="20px" $size="l" $on />
      <SwitchOpen
        title="SwitchOpen l on spread"
        data-expect="20px"
        {...{ $size: "l" as const, $on: true }}
      />
      <SwitchOpen title="SwitchOpen l" data-expect="30px" $size="l" />
      <SwitchOpen title="SwitchOpen l spread" data-expect="30px" {...{ $size: "l" as const }} />
      <Const title="Const a b" data-expect="30px" $a $b />
      <Const title="Const a b spread" data-expect="30px" {...{ $a: true, $b: true }} />
      <Const title="Const b c" data-expect="20px" $b $c />
      <Const title="Const b c spread" data-expect="20px" {...{ $b: true, $c: true }} />
      <TwoNames title="TwoNames a" data-expect="20px" $a />
      <TwoNames title="TwoNames a spread" data-expect="20px" {...{ $a: true }} />
      <TwoNames title="TwoNames b" data-expect="30px" $b />
      <TwoNames title="TwoNames b spread" data-expect="30px" {...{ $b: true }} />
      <TwoDefaults title="TwoDefaults missing" data-expect="20px" />
      <TwoDefaults title="TwoDefaults missing spread" data-expect="20px" {...{}} />
      <TwoDefaults title="TwoDefaults l" data-expect="30px" $size="l" />
      <TwoDefaults title="TwoDefaults l spread" data-expect="30px" {...{ $size: "l" as const }} />
      <NullDefault title="NullDefault missing" data-expect="20px" />
      <NullDefault title="NullDefault missing spread" data-expect="20px" {...{}} />
      <NullDefault title="NullDefault null" data-expect="10px" $on={null} />
      <NullDefault title="NullDefault null spread" data-expect="10px" {...{ $on: null }} />
      <StyleName title="StyleName 2" data-expect="20px" $n={2} />
      <StyleName title="StyleName 2 spread" data-expect="20px" {...{ $n: 2 }} />
      <PropName title="PropName 1" data-expect="20px" $size={1} />
      <PropName title="PropName 1 spread" data-expect="20px" {...{ $size: 1 }} />
      <PropName title="PropName 2" data-expect="30px" $size={2} />
      <PropName title="PropName 2 spread" data-expect="30px" {...{ $size: 2 }} />
      <PropsObject title="PropsObject box on" data-expect="20px" $box={{ $on: true }} />
      <PropsObject
        title="PropsObject box on spread"
        data-expect="20px"
        {...{ $box: { $on: true } }}
      />
      <PropsObject title="PropsObject on" data-expect="30px" $box={{}} $on />
      <PropsObject title="PropsObject on spread" data-expect="30px" {...{ $box: {}, $on: true }} />
      <Nested title="Nested b" data-expect="10px" $b />
      <Nested title="Nested b spread" data-expect="10px" {...{ $b: true }} />
      <Nested title="Nested a" data-expect="20px" $a />
      <Nested title="Nested a spread" data-expect="20px" {...{ $a: true }} />
      <Nested title="Nested a b" data-expect="30px" $a $b />
      <Nested title="Nested a b spread" data-expect="30px" {...{ $a: true, $b: true }} />
      <Atoms title="Atoms off" data-expect="20px" />
      <Atoms title="Atoms off spread" data-expect="20px" {...{}} />
      <Atoms title="Atoms on" data-expect="30px" $on />
      <Atoms title="Atoms on spread" data-expect="30px" {...{ $on: true }} />
      <Unit title="Unit 0" data-expect="10px" $n={0} />
      <Unit title="Unit 0 spread" data-expect="10px" {...{ $n: 0 }} />
      <Unit title="Unit 10" data-expect="20px" $n={10} />
      <Unit title="Unit 10 spread" data-expect="20px" {...{ $n: 10 }} />
      <Minus title="Minus -20" data-expect="20px" $n={-20} />
      <Minus title="Minus -20 spread" data-expect="20px" {...{ $n: -20 }} />
      <Mixin title="Mixin off" data-expect="10px" $n={20} />
      <Mixin title="Mixin off spread" data-expect="10px" {...{ $n: 20 }} />
      <Mixin title="Mixin on" data-expect="20px" $on $n={20} />
      <Mixin title="Mixin on spread" data-expect="20px" {...{ $on: true, $n: 20 }} />
      <StaticExtended title="StaticExtended off" data-expect="10px" />
      <StaticExtended title="StaticExtended off spread" data-expect="10px" {...{}} />
      <StaticExtended title="StaticExtended on" data-expect="20px" $on />
      <StaticExtended title="StaticExtended on spread" data-expect="20px" {...{ $on: true }} />
      <Attrs title="Attrs s" data-expect="10px" $size="s" />
      <Attrs title="Attrs s spread" data-expect="10px" {...{ $size: "s" as const }} />
      <Attrs title="Attrs l" data-expect="20px" $size="l" />
      <Attrs title="Attrs l spread" data-expect="20px" {...{ $size: "l" as const }} />
      <Extended title="Extended l" data-expect="20px" $size="l" />
      <Extended title="Extended l spread" data-expect="20px" {...{ $size: "l" as const }} />
      <Extended title="Extended l big" data-expect="30px" $size="l" $big />
      <Extended
        title="Extended l big spread"
        data-expect="30px"
        {...{ $size: "l" as const, $big: true }}
      />
    </>
  );
}
