import { styled } from "@yak/react";

const Box = styled.div<{ $state: string }>`
  &:${({ $state }) => $state} {
    color: red;
  }
`;
