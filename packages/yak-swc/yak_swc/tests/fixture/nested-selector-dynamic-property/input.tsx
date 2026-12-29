import { styled } from "@yak/react";

const Box = styled.div<{ $color: string }>`
  &:hover {
    color: ${({ $color }) => $color};
  }
`;
