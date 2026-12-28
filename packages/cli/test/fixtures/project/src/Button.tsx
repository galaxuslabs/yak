import { styled } from "@yak/react";
import { colors } from "./theme";

export const Button = styled.button`
  background-color: ${colors.primary};
  padding: 10px 20px;
  &:hover {
    color: white;
  }
`;

export const App = () => <Button>Hi</Button>;
