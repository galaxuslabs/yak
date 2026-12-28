import { css, styled } from "@yak/react";
import type { ReactNode } from "react";

// The styled components are in a file of their own. A usage in another file
// does not fold, so each one renders through the runtime in both fold modes.

type ButtonProps = {
  className?: string;
  title?: string;
  "data-attrs"?: string;
  icon?: ReactNode;
  children?: ReactNode;
};

// A target with two props that hold JSX. It reads `icon` before `children`.
const Button = (props: ButtonProps) => (
  <button className={props.className} title={props.title} data-attrs={props["data-attrs"]}>
    {props.icon}
    {props.children}
  </button>
);

export const StaticButton = styled(Button)`
  padding: 1px;
`;

export const DynamicButton = styled(Button)<{ $on?: boolean }>`
  padding: 1px;
  ${({ $on }) =>
    $on &&
    css`
      color: rgb(255, 0, 0);
    `}
`;

export const AttrsButton = styled(Button).attrs({ "data-attrs": "yes" })<{ $on?: boolean }>`
  padding: 1px;
  ${({ $on }) =>
    $on &&
    css`
      color: rgb(255, 0, 0);
    `}
`;

// Tag targets: one for each way the runtime prints a tag.
export const StaticBox = styled.div`
  padding: 1px;
`;

export const DynamicBox = styled.div<{ $on?: boolean }>`
  padding: 1px;
  ${({ $on }) =>
    $on &&
    css`
      color: rgb(255, 0, 0);
    `}
`;

export const VariableBox = styled.div<{ $width: number }>`
  padding: 1px;
  width: ${({ $width }) => $width}px;
`;

export const AttrsBox = styled.div.attrs({ "data-attrs": "yes" })`
  padding: 1px;
`;
