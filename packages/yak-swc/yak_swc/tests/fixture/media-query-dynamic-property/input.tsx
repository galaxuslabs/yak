import { styled } from "@yak/react";

const Box = styled.div<{ $color: string }>`
  @media (min-width: 768px) {
    color: ${({ $color }) => $color};
  }
`;
