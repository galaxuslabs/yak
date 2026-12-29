// A usage of a component with CSS variables folds into the plain element. The
// CSS variables go into the `style` attribute. React evaluates each attribute
// one time, in source order, so a value with a call takes the element-wrap.
import { styled, css } from "@yak/react";

declare const x: number;
declare const on: boolean;
declare const color: string;
declare const f: () => number;
declare const g: () => boolean;
declare const userStyle: Record<string, string>;

const Dot = styled.div<{ $x?: number }>`
  left: ${({ $x }) => $x}px;
`;

export const Values = () => (
  <section>
    {/* a value without a call is written at its read */}
    <Dot $x={x} />
    <Dot $x={4} />
    {/* no value: the helper gets `undefined`, like in the runtime */}
    <Dot />
    {/* other attributes and children stay */}
    <Dot id="dot" $x={x}>
      text
    </Dot>
    {/* a user className merges with the class name */}
    <Dot className="user" $x={x} />
    {/* a call takes the element-wrap, so it runs one time */}
    <Dot $x={f()} />
    {/* the element-wrap keeps the order of the calls */}
    <Dot id={String(g())} $x={f()} title={String(f())} />
  </section>
);

const Color = styled.span<{ $color?: string; $width?: number }>`
  color: ${({ $color }) => $color};
  width: ${({ $width }) => $width}px;
`;

export const TwoVariables = () => <Color $color={color} $width={x} />;

// a CSS variable inside a condition keeps the condition
const Box = styled.div<{ $on?: boolean; $x?: number }>`
  ${({ $on, $x }) =>
    $on &&
    css`
      left: ${() => $x}px;
    `}
`;

export const Conditions = () => (
  <section>
    <Box $on $x={4} />
    <Box $on={on} $x={x} />
    {/* a call that the class name and the style read takes the element-wrap */}
    <Box $on={g()} />
    <Box $on={g()} $x={f()} />
  </section>
);

export const UserStyle = () => (
  <section>
    {/* the keys of a style object literal come first */}
    <Dot style={{ color: "red" }} $x={x} />
    <Dot style={{ color }} $x={x} />
    <Dot style={{ color: "red" }} $x={f()} />
    {/* a call in the style object stays at its place */}
    <Dot style={{ width: f() }} $x={x} />
  </section>
);

export const KeepsRuntimeComponent = () => (
  <section>
    {/* a style that is no object literal */}
    <Dot style={userStyle} $x={x} />
    {/* a style object with a spread */}
    <Dot style={{ ...userStyle }} $x={x} />
    {/* a call in the style object next to a value with a call: the
        element-wrap would move the call out of the style object */}
    <Dot style={{ width: f() }} $x={f()} />
    {/* a spread of props */}
    <Dot {...userStyle} $x={x} />
    {/* the condition of the component has a call. The class name and each
        CSS variable would run it */}
    <Checked $x={x} />
  </section>
);

declare const isBig: (x?: number) => boolean;

const Checked = styled.div<{ $x?: number }>`
  ${({ $x }) =>
    isBig($x) &&
    css`
      left: ${() => $x}px;
    `}
`;

// a read of the theme keeps the runtime component
const Themed = styled.div`
  left: ${({ theme }) => theme.left}px;
`;

export const KeepsThemed = () => <Themed />;
