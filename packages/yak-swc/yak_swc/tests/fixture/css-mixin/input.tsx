import { atoms, styled, css } from "@yak/react";

const buttonStyles = css`
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  ${({ $active }) => $active && css`
    background-color: #f0f0f0;
    max-width: ${({ $letters }) => $letters * 15}px;
  `}
  width: ${({ $letters }) => $letters * 10}px;
  ${function ({ $letters }) {
    return $letters > 5 && css`
      color: red;
    `;
  }}
`;

export const ThemedButton = styled.button`
   ${buttonStyles}
`;

export const CustomThemedButton = styled.button`
  color: red;
   ${buttonStyles}
`; 

const sizes = { small: css`padding: 4px;`, large: css`padding: 8px;` };
const spacing = { small: atoms("m-1"), large: atoms("m-2") };

export const Sized = styled.button<{ $size: "small" | "large" }>`
  ${({ $size }) => ($size === "small" ? sizes.small : sizes.large)};
  ${({ $size }) => spacing[$size]};
  ${({ $size }) => ({ small: css`top: 1px;`, large: css`top: 2px;` })[$size]};
  ${({ $size }) => {
    const styles = { small: css`left: 1px;`, large: css`left: 2px;` };
    return styles[$size];
  }};
`;
