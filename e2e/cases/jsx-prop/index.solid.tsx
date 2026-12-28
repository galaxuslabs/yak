import { createSignal } from "solid-js";
import {
  AttrsBox,
  AttrsButton,
  DynamicBox,
  DynamicButton,
  StaticBox,
  StaticButton,
  VariableBox,
} from "./components";

// A prop that holds JSX creates its elements when some code reads it. Each
// read creates them again, and each element takes a hydration key. Thus the
// runtime must leave each read to the target: one time, in the order of the
// target. This case fails when the runtime reads such a prop itself.

/** how many times Solid created a Part in the browser */
let created = 0;

const Part = (props: { id: string }) => {
  (globalThis as { __partsCreated?: number }).__partsCreated = ++created;
  const [count, setCount] = createSignal(0);
  return (
    <span data-testid={props.id} onClick={() => setCount(count() + 1)}>
      {props.id} {count()}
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
      <StaticBox class="user">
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
