import { styled } from "@yak/react/internal";
import type { ComponentProps, ComponentType } from "react";
import { Avatar } from "./avatar";
import "data:text/css;base64,LnltN3VCQnUgewogIGNvbG9yOiBncmVlbjsKfS55bTd1QkJ1MSB7CiAgYm9yZGVyLXJhZGl1czogNTAlOwp9LnltN3VCQnUyIHsKICBjb2xvcjogcmVkOwp9";
const Icon = (props: ComponentProps<"b">)=><b {...props}>default icon</b>;
// bails: a parameter at the usage has the same name as the wrapped component
const GreenIcon = /*YAK Extracted CSS:
.ym7uBBu {
  color: green;
}
*/ /*#__PURE__*/ (styled(Icon))("ym7uBBu");
export function Row({ Icon }: {
    Icon: ComponentType;
}) {
    return <p>
      <GreenIcon/> <Icon/>
    </p>;
}
// bails: a local at the usage has the same name as the wrapped component
const RoundAvatar = /*YAK Extracted CSS:
.ym7uBBu1 {
  border-radius: 50%;
}
*/ /*#__PURE__*/ (styled(Avatar))("ym7uBBu1");
export function Profile() {
    const Avatar = ()=><i/>;
    return <div>
      <RoundAvatar/> <Avatar/>
    </div>;
}
// folds: no other binding has the name of the wrapped component
const Label = (props: ComponentProps<"span">)=><span {...props}/>;
const RedLabel = /*YAK Extracted CSS:
.ym7uBBu2 {
  color: red;
}
*/ /*#__PURE__*/ (styled(Label))("ym7uBBu2");
export const Title = ()=><Label className="ym7uBBu2">title</Label>;
