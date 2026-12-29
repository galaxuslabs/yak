// For @yak/solid, a usage of a component with CSS variables folds into the
// plain element. The CSS variables go into the `style` attribute as an object
// literal, which Solid compiles to one update per variable.
import { styled, css } from "@yak/solid";

declare const x: () => number;
declare const on: () => boolean;
declare const color: string;
declare const userStyle: Record<string, string>;

const Dot = styled.div`
  left: ${({ $x }) => $x}px;
`;

export const Values = () => (
  <section>
    {/* a call that the style reads one time is written at its read */}
    <Dot $x={x()} />
    {/* a value without a call */}
    <Dot $x={4} />
    {/* no value: the helper gets `undefined`, like in the runtime */}
    <Dot />
    {/* other attributes and children stay */}
    <Dot id="dot" $x={x()}>
      text
    </Dot>
    {/* a user class merges with the class name */}
    <Dot class="user" $x={x()} />
  </section>
);

const Color = styled.span`
  color: ${({ $color }) => $color};
  width: ${({ $width }) => $width}px;
`;

export const TwoVariables = () => <Color $color={color} $width={x()} />;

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
    {/* values without a call are written at each read */}
    <Box $on $x={4} />
    {/* a call that is read two times or in a condition becomes an argument */}
    <Box $on={on()} $x={x()} />
  </section>
);

// both branches set a CSS variable
const Branches = styled.div<{ $on?: boolean; $x?: number }>`
  ${({ $on, $x }) =>
    $on
      ? css`
          left: ${() => $x}px;
        `
      : css`
          right: ${() => $x}px;
        `}
`;

export const BothBranches = () => <Branches $on={on()} $x={4} />;

// a value that the fold function reads two times
const Twice = styled.div<{ $x?: number }>`
  left: ${({ $x }) => $x}px;
  top: ${({ $x }) => $x}px;
`;

export const ReadTwice = () => (
  <section>
    <Twice $x={4} />
    <Twice $x={x()} />
  </section>
);

export const UserStyle = () => (
  <section>
    {/* the keys of a style object literal come first */}
    <Dot style={{ color: "red" }} $x={x()} />
    <Dot style={{ color }} $x={x()} />
    {/* an empty style object */}
    <Dot style={{}} $x={x()} />
  </section>
);

export const KeepsRuntimeComponent = () => (
  <section>
    {/* a style string */}
    <Dot style="color: red" $x={x()} />
    {/* a style that is no object literal */}
    <Dot style={userStyle} $x={x()} />
    {/* a style object with a spread */}
    <Dot style={{ ...userStyle }} $x={x()} />
    {/* a spread of props */}
    <Dot {...userStyle} $x={x()} />
    {/* the condition of the component has a call. The class name and each
        CSS variable would run it */}
    <Checked $x={x()} />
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

// a prop that stays on the element and is a call
const Sized = styled.div<{ width?: number }>`
  left: ${({ width }) => width}px;
`;

export const NativeProp = () => (
  <section>
    <Sized width={4} />
    <Sized width={x()} />
  </section>
);

// The css prop. Its CSS variables go into the `style` attribute as well
export const CssProp = () => (
  <section>
    {/* no CSS variable: folds into the class */}
    <div css={css`color: red;`} />
    {/* a condition without a CSS variable: folds into the class */}
    <div
      css={css`
        color: red;
        ${() =>
          on() &&
          css`
            color: blue;
          `}
      `}
    />
    {/* a CSS variable */}
    <div
      css={css`
        left: ${() => x()}px;
      `}
    />
    {/* a CSS variable without a unit */}
    <div
      css={css`
        color: ${() => color};
      `}
    />
    {/* a CSS variable inside a condition */}
    <div
      css={css`
        ${() =>
          on() &&
          css`
            left: ${() => x()}px;
          `}
      `}
    />
    {/* a CSS variable next to a class */}
    <div
      class="user"
      css={css`
        left: ${() => x()}px;
      `}
    />
    {/* a CSS variable next to a style object literal */}
    <div
      style={{ color: "red" }}
      css={css`
        left: ${() => x()}px;
      `}
    />
    {/* a CSS variable next to a style that is no object literal */}
    <div
      style={userStyle}
      css={css`
        left: ${() => x()}px;
      `}
    />
    {/* a CSS variable next to a spread of props */}
    <div
      {...userStyle}
      css={css`
        left: ${() => x()}px;
      `}
    />
  </section>
);
