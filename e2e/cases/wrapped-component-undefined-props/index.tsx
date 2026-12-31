import { styled } from "@yak/react";
import type { ComponentProps } from "react";

const Button = (props: ComponentProps<"button">) => <button type="button" {...props} />;

const StyledButton = styled(Button)`
  padding: 12px;
`;

const OptionalButton = ({ type }: { type?: "button" | "submit" }) => (
  <StyledButton data-testid="button-default" type={type}>
    default
  </StyledButton>
);

const DynamicButton = ({ type }: { type?: "button" | "submit" }) => (
  <StyledButton data-testid="button-dynamic" type={type}>
    dynamic
  </StyledButton>
);

export default function App() {
  return (
    <>
      <OptionalButton />
      <DynamicButton type="submit" />
      <StyledButton data-testid="button-literal" type="submit">
        literal
      </StyledButton>
    </>
  );
}
