import { styled } from "@yak/react/internal";
import type { ComponentProps, ComponentType } from "react";
import { Avatar } from "./avatar";
import "data:text/css;base64,LmlucHV0X0dyZWVuSWNvbl9tN3VCQnUgewogIGNvbG9yOiBncmVlbjsKfS5pbnB1dF9Sb3VuZEF2YXRhcl9tN3VCQnUgewogIGJvcmRlci1yYWRpdXM6IDUwJTsKfS5pbnB1dF9SZWRMYWJlbF9tN3VCQnUgewogIGNvbG9yOiByZWQ7Cn0=";
const Icon = (props: ComponentProps<"b">)=><b {...props}>default icon</b>;
// bails: a parameter at the usage has the same name as the wrapped component
const GreenIcon = /*YAK Extracted CSS:
.input_GreenIcon_m7uBBu {
  color: green;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ (styled(Icon))("input_GreenIcon_m7uBBu"), {
    "displayName": "GreenIcon"
});
export function Row({ Icon }: {
    Icon: ComponentType;
}) {
    return <p>
      <GreenIcon/> <Icon/>
    </p>;
}
// bails: a local at the usage has the same name as the wrapped component
const RoundAvatar = /*YAK Extracted CSS:
.input_RoundAvatar_m7uBBu {
  border-radius: 50%;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ (styled(Avatar))("input_RoundAvatar_m7uBBu"), {
    "displayName": "RoundAvatar"
});
export function Profile() {
    const Avatar = ()=><i/>;
    return <div>
      <RoundAvatar/> <Avatar/>
    </div>;
}
// folds: no other binding has the name of the wrapped component
const Label = (props: ComponentProps<"span">)=><span {...props}/>;
const RedLabel = /*YAK Extracted CSS:
.input_RedLabel_m7uBBu {
  color: red;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ (styled(Label))("input_RedLabel_m7uBBu"), {
    "displayName": "RedLabel"
});
export const Title = ()=><Label className="input_RedLabel_m7uBBu">title</Label>;
