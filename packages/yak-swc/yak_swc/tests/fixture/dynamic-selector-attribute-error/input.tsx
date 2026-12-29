import { styled } from "@yak/react";

const Box = styled.div<{ $state: string }>`
  [data-state=${({ $state }) => $state}] {
    color: red;
  }
`;
