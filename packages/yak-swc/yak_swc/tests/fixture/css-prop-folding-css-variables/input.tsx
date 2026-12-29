// A css prop with a dynamic value folds into `className` and `style`. React
// evaluates each attribute one time, in source order, so the fold keeps the
// merge call where it would change that.
import { css } from "@yak/react";

declare const x: number;
declare const on: boolean;
declare const color: string;
declare const f: () => number;
declare const g: () => boolean;
declare const userStyle: Record<string, string>;

export const Folds = () => (
  <section>
    {/* a CSS variable with a unit */}
    <div
      css={css`
        left: ${() => x}px;
      `}
    />
    {/* a CSS variable without a unit becomes text */}
    <div
      css={css`
        color: ${() => color};
      `}
    />
    {/* a negative value */}
    <div
      css={css`
        left: -${() => x}px;
      `}
    />
    {/* a call runs one time, at the place of the css prop */}
    <div
      id="a"
      css={css`
        left: ${() => f()}px;
      `}
      title="b"
    />
    {/* a CSS variable inside a condition keeps the condition */}
    <div
      css={css`
        color: red;
        ${() =>
          on &&
          css`
            left: ${() => x}px;
          `}
      `}
    />
    {/* both branches set a CSS variable */}
    <div
      css={css`
        ${() =>
          on
            ? css`
                left: ${() => x}px;
              `
            : css`
                right: ${() => x}px;
              `}
      `}
    />
    {/* a ternary of two css values */}
    <div
      css={
        on
          ? css`
              left: ${() => x}px;
            `
          : css`
              color: red;
            `
      }
    />
    {/* the keys of a style object literal come first */}
    <div
      style={{ color: "red" }}
      css={css`
        left: ${() => x}px;
      `}
    />
  </section>
);

export const KeepsMergeCall = () => (
  <section>
    {/* the condition of a CSS variable is a call */}
    <div
      css={css`
        ${() =>
          g() &&
          css`
            left: ${() => x}px;
          `}
      `}
    />
    {/* a value with a call next to a style attribute */}
    <div
      style={{ color: "red" }}
      css={css`
        left: ${() => f()}px;
      `}
    />
    {/* a style that is no object literal */}
    <div
      style={userStyle}
      css={css`
        left: ${() => x}px;
      `}
    />
    {/* a style object with a spread */}
    <div
      style={{ ...userStyle }}
      css={css`
        left: ${() => x}px;
      `}
    />
    {/* a className */}
    <div
      className="user"
      css={css`
        left: ${() => x}px;
      `}
    />
    {/* a spread of props */}
    <div
      {...userStyle}
      css={css`
        left: ${() => x}px;
      `}
    />
  </section>
);
