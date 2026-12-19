import { styled } from "@yak/react";
import type { ComponentProps, ComponentType } from "react";
import { Avatar } from "./avatar";

const Icon = (props: ComponentProps<"b">) => <b {...props}>default icon</b>;

// bails: a parameter at the usage has the same name as the wrapped component
const GreenIcon = styled(Icon)`
  color: green;
`;

export function Row({ Icon }: { Icon: ComponentType }) {
  return (
    <p>
      <GreenIcon /> <Icon />
    </p>
  );
}

// bails: a local at the usage has the same name as the wrapped component
const RoundAvatar = styled(Avatar)`
  border-radius: 50%;
`;

export function Profile() {
  const Avatar = () => <i />;
  return (
    <div>
      <RoundAvatar /> <Avatar />
    </div>
  );
}

// folds: no other binding has the name of the wrapped component
const Label = (props: ComponentProps<"span">) => <span {...props} />;

const RedLabel = styled(Label)`
  color: red;
`;

export const Title = () => <RedLabel>title</RedLabel>;
