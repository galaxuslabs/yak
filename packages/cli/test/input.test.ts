/**
 * The two parsers of user input that the spawn tests can't reach: snippets need the
 * right import, and the repl needs keys split out of what the terminal sends
 */
import { describe, expect, it } from "vitest";
import { addMissingImports } from "../src/autoImport.ts";
import { createInputReader } from "../src/lineEditor.ts";

describe("addMissingImports", () => {
  it.each([
    ["const A = styled.div`color: red;`", ["styled"]],
    ["const A = styled(Button)`color: red;`", ["styled"]],
    ["const a = css`color: red;`; const f = keyframes`from {}`", ["css", "keyframes"]],
    ['import { styled } from "@yak/react"\nconst A = styled.div``', []],
    ["import {\n  styled,\n} from '@yak/react'\nconst A = styled.div``", []],
    ["const styled = make(); const A = styled.div``", []],
    ['const label = "css(" + theme.css(x)', []],
  ])("adds the import for %j", (code, added) => {
    expect(addMissingImports(code).added).toEqual(added);
  });

  it("puts the import in front of the first line", () => {
    const result = addMissingImports("const A = styled.div``;\nconst B = 1;");
    expect(result.code.split("\n")).toHaveLength(2);
    expect(result.code.slice(result.prefixLength)).toBe("const A = styled.div``;\nconst B = 1;");
  });
});

describe("createInputReader", () => {
  it("splits a command and Enter that arrive together", () => {
    expect(createInputReader()(".exit\r")).toEqual([
      { kind: "key", key: ".exit" },
      { kind: "key", key: "\r" },
    ]);
  });

  it("keeps Alt+Enter and arrow keys as one key each", () => {
    expect(createInputReader()("a\x1b\r\x1b[D")).toEqual([
      { kind: "key", key: "a" },
      { kind: "key", key: "\x1b\r" },
      { kind: "key", key: "\x1b[D" },
    ]);
  });

  it("reads a bracketed paste across chunks as one text", () => {
    const read = createInputReader();
    expect(read("\x1b[200~line 1\r")).toEqual([]);
    expect(read("line 2\x1b[201~x")).toEqual([
      { kind: "paste", text: "line 1\rline 2" },
      { kind: "key", key: "x" },
    ]);
  });
});
