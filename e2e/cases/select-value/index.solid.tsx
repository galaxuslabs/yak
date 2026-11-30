import { For, createSignal } from "solid-js";
import { styled } from "@yak/solid";

const Select = styled.select`
  color: rgb(0, 128, 0);
`;
// object attrs with plain values print into the opening tag
const Option = styled.option.attrs({ "data-option": "yes" })`
  color: rgb(0, 0, 255);
`;
const PlainOption = styled.option`
  color: rgb(0, 0, 255);
`;
// style values at render time keep both tags on the runtime path in both fold modes
const DynamicSelect = styled.select<{ $tone: string }>`
  color: ${(props) => props.$tone};
`;
const DynamicOption = styled.option<{ $tone: string }>`
  color: ${(props) => props.$tone};
`;

const tone = "rgb(255, 0, 0)";

export default function App() {
  const [value, setValue] = createSignal("b");
  return (
    <div>
      <Select data-testid="static" value="b">
        <Option value="a">A</Option>
        <Option value="b">B</Option>
      </Select>
      <DynamicSelect data-testid="dynamic" $tone={tone} value={value()}>
        <DynamicOption $tone={tone} value="a">
          A
        </DynamicOption>
        <DynamicOption $tone={tone} value="b">
          B
        </DynamicOption>
      </DynamicSelect>
      {/* an option without a value attribute matches by its text */}
      <DynamicSelect data-testid="text" $tone={tone} value="B">
        <PlainOption>A</PlainOption>
        <PlainOption>B</PlainOption>
      </DynamicSelect>
      <DynamicSelect data-testid="native-options" $tone={tone} value="b">
        <option value="a">A</option>
        <option value="b">B</option>
      </DynamicSelect>
      <select data-testid="native-select" value="b">
        <DynamicOption $tone={tone} value="a">
          A
        </DynamicOption>
        <DynamicOption $tone={tone} value="b">
          B
        </DynamicOption>
      </select>
      <DynamicSelect data-testid="for" $tone={tone} value="b">
        <For each={["a", "b"]}>
          {(name) => (
            <DynamicOption $tone={tone} value={name}>
              Option {name}
            </DynamicOption>
          )}
        </For>
      </DynamicSelect>
      <button data-testid="change" onClick={() => setValue("a")}>
        change
      </button>
    </div>
  );
}
