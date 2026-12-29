import { styled } from "@yak/react";

const Box = styled.div<{ $state: string }>`
  .child:${({ $state }) => $state} {
    color: red;
  }
`;
