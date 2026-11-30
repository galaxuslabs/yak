import { atoms, css, styled } from "@yak/react";

const flex = atoms("flex");
const IS_BETA = true;

// These components fold. A css or atoms call is always truthy, so blue only
// applies when the left side returns no such call
export const AndLeft = styled.button<{ $on?: boolean }>`
  color: black;
  ${({ $on }) => ($on && css`color: red;`) || css`color: blue;`}
`;

export const TernaryCons = styled.div<{ $on?: boolean; $off?: boolean }>`
  ${({ $on, $off }) => ($on ? atoms("text-red")! : $off) || css`color: blue;`}
`;

export const TernaryAlt = styled.div<{ $on?: boolean }>`
  ${({ $on }) => ($on ? undefined : css`color: red;`) || css`color: blue;`}
`;

export const Chain = styled.div<{ $off?: boolean; $on?: boolean }>`
  ${({ $off, $on }) => $off || ($on ? css`color: red;` : null) || css`color: blue;`}
`;

// These components fold. The left side can only return a literal, a prop read, the result
// of a comparison or the result of a call that starts with a prop
export const NameInCondition = styled.div<{ $off?: boolean }>`
  ${({ $off }) => (IS_BETA && $off) || $off === IS_BETA || css`color: blue;`}
`;

export const Literals = styled.div<{ $label?: string }>`
  ${({ $label = "none" }) => $label || `${$label}` || css`color: blue;`}
`;

export const ReservedProp = styled.div<{ class?: string }>`
  ${(p) => p.class || css`color: blue;`}
`;

export const ThemeMember = styled.div`
  ${({ theme }) => theme.off || css`color: blue;`}
`;

export const MemberOfCall = styled.div<{ $label: string }>`
  ${({ $label }) => $label!.trim().length || css`color: blue;`}
`;

export const MemberOfOptionalCall = styled.div<{ $label?: string }>`
  ${({ $label }) => $label?.trim().length || css`color: blue;`}
`;

// These components stay unfolded. The fold would write the class name of blue
// twice, or it does not know the operator
export const TernaryBoth = styled.div<{ $on?: boolean; $big?: boolean }>`
  ${({ $on, $big }) => ($on ? $big && css`color: red;` : $big) || css`color: blue;`}
`;

export const AndOr = styled.div<{ $on?: boolean; $big?: boolean }>`
  ${({ $on, $big }) => ($on && ($big || css`color: red;`)) || css`color: blue;`}
`;

export const Nullish = styled.div<{ $on?: boolean }>`
  ${({ $on }) => ($on ?? css`color: red;`) || css`color: blue;`}
`;

// These components stay unfolded. The left side can return stored styles
export const StoredName = styled.div<{ $on?: boolean }>`
  ${({ $on }) => ($on && flex) || css`color: blue;`}
`;

export const StoredOptionalMember = styled.div<{ $size: string }>`
  ${({ $size }) => sizes?.[$size] || css`color: blue;`}
`;

export const StoredInObject = styled.div<{ $size: string }>`
  ${({ $size }) => ({ s: flex })[$size] || css`color: blue;`}
`;

export const OptionalCall = styled.div<{ $label?: string }>`
  ${({ $label }) => pick?.($label) || css`color: blue;`}
`;
