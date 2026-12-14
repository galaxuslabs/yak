import { useState } from "react";
import {
  AttrsBox,
  AttrsButton,
  DynamicBox,
  DynamicButton,
  StaticBox,
  StaticButton,
  VariableBox,
} from "./components";

// The React twin of the Solid case. A React element is a value, so a second
// read creates nothing. The case only checks that each part is in the page
// one time and reacts to a click.

const Part = (props: { id: string }) => {
  const [count, setCount] = useState(0);
  return (
    <span data-testid={props.id} onClick={() => setCount(count + 1)}>
      {props.id} {count}
    </span>
  );
};

export default function App() {
  return (
    <div>
      <StaticButton icon={<Part id="static-button-icon" />}>
        <Part id="static-button-child" />
      </StaticButton>
      <DynamicButton $on icon={<Part id="dynamic-button-icon" />}>
        <Part id="dynamic-button-child" />
      </DynamicButton>
      <DynamicButton $on title="t" icon={<Part id="titled-button-icon" />}>
        <Part id="titled-button-child" />
      </DynamicButton>
      <AttrsButton $on icon={<Part id="attrs-button-icon" />}>
        <Part id="attrs-button-child" />
      </AttrsButton>
      <StaticBox>
        <Part id="static-box-child" />
      </StaticBox>
      <StaticBox className="user">
        <Part id="class-box-child" />
      </StaticBox>
      <StaticBox title="t">
        <Part id="titled-box-child" />
      </StaticBox>
      <DynamicBox $on>
        <Part id="dynamic-box-child" />
      </DynamicBox>
      <DynamicBox $on title="t">
        <Part id="dynamic-titled-box-child" />
      </DynamicBox>
      <VariableBox $width={200}>
        <Part id="variable-box-child" />
      </VariableBox>
      <VariableBox $width={200} title="t" style={{ margin: "1px" }}>
        <Part id="variable-titled-box-child" />
      </VariableBox>
      <AttrsBox>
        <Part id="attrs-box-child" />
      </AttrsBox>
    </div>
  );
}
