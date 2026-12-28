import { styled } from "@yak/react";

export const Tab = styled.div<{ $active: boolean }>`
  font-weight: ${({ $active }) => ($active ? 600 : 400)};
`;
