"use client";

import { useState } from "react";
import { styled } from "@yak/react";

const DynamicSelect = styled.select<{ $tone: string }>`
  color: ${(props) => props.$tone};
`;
const DynamicOption = styled.option<{ $tone: string }>`
  color: ${(props) => props.$tone};
`;

const tone = "rgb(255, 0, 0)";
const ignoreChange = () => {};

export default function App() {
  const [value, setValue] = useState("b");
  return (
    <div>
      <DynamicSelect data-testid="dynamic" $tone={tone} value={value} onChange={ignoreChange}>
        <DynamicOption $tone={tone} value="a">
          A
        </DynamicOption>
        <DynamicOption $tone={tone} value="b">
          B
        </DynamicOption>
      </DynamicSelect>
      <button data-testid="change" onClick={() => setValue("a")}>
        change
      </button>
    </div>
  );
}
