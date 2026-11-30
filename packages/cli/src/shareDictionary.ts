/**
 * Preset dictionary 1 of the playground share links (`?q=1…`), copied from
 * docs/src/lib/playground/share-dictionaries/dict-1.ts.
 *
 * Deflate copies runs of bytes from a preset dictionary, so a link only stores
 * what differs from this text. The playground decodes a `?q=1…` link with its
 * own copy, so this text must stay byte for byte the same as the docs file.
 * The `--share` test in test/cli.test.ts decodes a link with the playground's code,
 * which fails when the two differ.
 */

const snippets = [
  `import { styled, css } from "@yak/react";`,
  `import { styled } from "@yak/react";`,
  `import { css } from "@yak/react";`,
  `import { styled, css } from "@yak/solid";`,
  `import { styled } from "@yak/solid";`,
  `import { createSignal } from "solid-js";`,
  `import { useState } from "react";`,
  ` from "react";`,
  `export default function App() {`,
  `export default `,
  `export const `,
  "css={css`",
  " = styled.",
  " = styled(",
  "div`\n",
  "button`\n",
  "display: grid;",
  "display: flex;",
  "display: block;",
  "display: inline-block;",
  "display: none;",
  "@supports (",
  "@media (",
  "@container (",
  "&:hover {",
  "&::before {",
  'content: "";',
  "background-color: ",
  "background: ",
  "color: ",
  "transparent",
  "-webkit-",
  "linear-gradient(",
  "border: 1px solid ",
  "transform: ",
  "translate",
  "padding: ",
  "margin: ",
  "text-align: center;",
  "font-size: ",
  "font-weight: ",
  "border-radius: ",
  "position: absolute;",
  "position: relative;",
  "transition: ",
  "cursor: pointer;",
  "animation: ",
  "const ",
  "\n  return ",
  " }) =>",
  "useEffect",
  "useState",
  "useRef",
  "useCallback",
  "useMemo",
];

/**
 * The files of the playground example in each framework that `?q=1…` links
 * compress against, keyed by file name without extension.
 * The default framework comes last.
 */
const exampleFiles: Record<string, string>[] = [
  // solid
  {
    index: `import { styled, css } from "@yak/solid";
import { createSignal } from "solid-js";
import { Title } from "./title";
import { yakWidth } from "./sizes.yak";

export default function App() {
  const [small, setSmall] = createSignal(false);

  return (
    <Center>
      <Yak
        $small={small()}
        onClick={() => setSmall(!small())}
        src="/img/yak-jumping.png"
        alt="The yak mascot. Click it!"
      />
      <Title>yak</Title>
    </Center>
  );
}

const Center = styled.div\`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 32px;
  min-height: 100%;
\`;

const Yak = styled.img<{ $small?: boolean }>\`
  width: \${yakWidth.big};
  cursor: pointer;
  transition: width 0.3s, transform 0.2s;

  &:hover {
    transform: translateY(-8px) rotate(-4deg);
  }

  \${(props) =>
    props.$small &&
    css\`
      width: \${yakWidth.small};
    \`}
\`;
`,
    title: `import { styled } from "@yak/solid";

export const Title = styled.h1\`
  margin: 0;
  font: 800 4.5rem/1.15 system-ui, sans-serif;
  background: linear-gradient(45deg, #d1c170, #ed8080);
  background-clip: text;
  color: transparent;
\`;
`,
    "sizes.yak": `const base = 230;

export const yakWidth = {
  big: \`\${base}px\`,
  small: \`\${Math.round(base * 0.65)}px\`,
};
`,
  },
  // react
  {
    index: `import { styled, css } from "@yak/react";
import { useState } from "react";
import { Title } from "./title";
import { yakWidth } from "./sizes.yak";

export default function App() {
  const [small, setSmall] = useState(false);

  return (
    <Center>
      <Yak
        $small={small}
        onClick={() => setSmall(!small)}
        src="/img/yak-jumping.png"
        alt="The yak mascot. Click it!"
      />
      <Title>yak</Title>
    </Center>
  );
}

const Center = styled.div\`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 32px;
  min-height: 100%;
\`;

const Yak = styled.img<{ $small?: boolean }>\`
  width: \${yakWidth.big};
  cursor: pointer;
  transition: width 0.3s, transform 0.2s;

  &:hover {
    transform: translateY(-8px) rotate(-4deg);
  }

  \${({ $small }) =>
    $small &&
    css\`
      width: \${yakWidth.small};
    \`}
\`;
`,
    title: `import { styled } from "@yak/react";

export const Title = styled.h1\`
  margin: 0;
  font: 800 4.5rem/1.15 system-ui, sans-serif;
  background: linear-gradient(45deg, #d1c170, #ed8080);
  background-clip: text;
  color: transparent;
\`;
`,
    "sizes.yak": `const base = 230;

export const yakWidth = {
  big: \`\${base}px\`,
  small: \`\${Math.round(base * 0.65)}px\`,
};
`,
  },
];

/**
 * The dictionary text: the snippets, then each file as `name\0content`.
 * `\0` is the same separator that the link payload uses.
 */
export const dictionary = [
  ...snippets,
  ...exampleFiles.flatMap((files) => Object.entries(files).flat()),
].join("\0");
