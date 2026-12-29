import { styled } from "@yak/react";

const Box = styled.div<{ $state: string }>`
  &:not(${({ $state }) => $state}) {
    color: red;
  }
`;
