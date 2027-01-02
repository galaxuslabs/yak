import { atoms, css, styled } from "@yak/react";
import { outlined, colors, spacing } from "./other";

const local = css`
  outline: 3px solid red;
`;

const Wrapped = styled.div<{ $on?: boolean }>`
  ${(p) => p.$on && css`${outlined}`}
`;

const Local = styled.div<{ $on?: boolean }>`
  ${(p) => p.$on && local}
`;

const Atoms = styled.div<{ $on?: boolean }>`
  ${(p) => p.$on && atoms("shadow-md")}
`;

const PropertyValue = styled.div<{ $on?: boolean }>`
  color: ${(p) => (p.$on ? colors.primary : colors.secondary)};
  padding: ${(p) => p.$on && spacing}px;
`;
