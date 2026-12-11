/**
 * Runs the built CLI like an agent does: without a terminal and without colors.
 * The assertions check what the CLI owns, like headers, exit codes, hints and positions,
 * and never class name hashes or the wording of yak-swc errors.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { decompressWithDictionary } from "../../../docs/src/lib/playground/compress.ts";
import { defaultOptions, optionsFromParams } from "../../../docs/src/lib/playground/options.ts";
import { defaultDisplayOptions } from "../src/display.ts";

const bin = fileURLToPath(new URL("../dist/bin.js", import.meta.url));
const project = fileURLToPath(new URL("./fixtures/project/", import.meta.url));

function yak(args: string[], options: { cwd?: string; input?: string } = {}) {
  const result = spawnSync(process.execPath, [bin, ...args], {
    cwd: options.cwd ?? project,
    input: options.input,
    encoding: "utf8",
    /** pnpm sets NODE_PATH for scripts, which would let Node find the workspace's @yak/react anywhere */
    env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: undefined, NODE_PATH: undefined },
  });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

// A folder outside the repository, where no @yak/react can be found
const empty = mkdtempSync(join(tmpdir(), "yak-cli-test-"));
writeFileSync(join(empty, "a.tsx"), "export const a = 1;\n");
afterAll(() => rmSync(empty, { recursive: true, force: true }));

describe("yak", () => {
  it("prints the help for a bare yak", () => {
    const { status, stdout } = yak([]);
    expect(status).toBe(0);
    expect(stdout).toContain("doctor [files...]");
    expect(stdout).toContain("Exit codes");
  });

  it("names the versions it compiles with", () => {
    const { stdout } = yak(["--version"]);
    expect(stdout).toMatch(/@yak\/react \d+\.\d+\.\d+, @yak\/swc .* from this project/);
  });

  it.each([
    ["an unknown command", ["nope"]],
    ["help for an unknown command", ["help", "nope"]],
    ["a missing file", ["doctor", "nope.tsx"]],
    ["--watch without a terminal", ["debug", "src/Button.tsx", "--watch"]],
    ["repl without a terminal", ["repl"]],
    ["an empty snippet", ["debug", "-e", " "]],
    ["files and a snippet together", ["doctor", "src/Button.tsx", "-e", "x"]],
  ])("exits with 2 for %s", (_name, args) => {
    expect(yak(args).status).toBe(2);
  });
});

describe("yak debug", () => {
  it("prints the JSX and CSS views with their headers", () => {
    const { status, stdout, stderr } = yak(["debug", "src/Button.tsx"]);
    expect(status).toBe(0);
    expect(stderr).toMatch(/using @yak\/react .* from this project/);
    expect(stdout).toContain("// jsx: src/Button.tsx");
    expect(stdout).toContain("/* css: src/Button.yak.css */");
    expect(stdout).not.toContain("// js:");
  });

  it("selects the views with flags and prints one view without a header", () => {
    const both = yak(["debug", "src/Button.tsx", "--js", "--css"]).stdout;
    expect(both).toContain("// js: src/Button.tsx");
    expect(both).not.toContain("// jsx:");
    expect(yak(["debug", "src/Button.tsx", "--css"]).stdout).not.toContain("/* css:");
  });

  it("fills in values from other files, .yak.ts files and tsconfig paths", () => {
    expect(yak(["debug", "src/Button.tsx", "--css"]).stdout).toContain("#007bff");
    const { status, stdout } = yak(["debug", "src/Tokens.tsx", "--css"]);
    expect(status).toBe(0);
    expect(stdout).toContain("padding: 16px;");
    expect(stdout).toContain("color: #007bff;");
  });

  it("compiles a snippet from -e or stdin and adds the missing import", () => {
    const snippet = "const A = styled.div`color: red;`;\nexport const B = () => <A />;\n";
    const fromEval = yak(["debug", "-e", snippet, "--css"]);
    expect(fromEval.stderr).toContain('added import { styled } from "@yak/react"');
    expect(fromEval.stdout).toContain("color: red;");
    expect(yak(["debug", "-", "--css"], { input: snippet }).stdout).toContain("color: red;");
  });

  it("keeps the comments of the source and drops those of the compiler", () => {
    const snippet =
      "// a note\nconst A = styled.div`color: red;`;\nexport const B = () => <A />;\n";
    const { stdout } = yak(["debug", "-e", snippet, "--jsx", "--no-minify"]);
    expect(stdout).toContain("// a note");
    expect(stdout).not.toContain("YAK Extracted CSS");
    expect(stdout).not.toContain("__PURE__");
  });

  it("lists lint findings by rule after the views, and nothing for a clean file", () => {
    const { status, stderr } = yak(["debug", "src/warning.tsx"]);
    expect(status).toBe(0);
    expect(stderr).toMatch(/^src\/warning\.tsx:4:36 {2}warning {2}@yak\/style-conditions$/m);
    expect(stderr).toContain("yak doctor src/warning.tsx shows how to fix them");
    expect(yak(["debug", "src/Button.tsx"]).stderr).not.toContain("yak doctor");
  });

  it("lists lint findings by position, not errors first", () => {
    const code = [
      'import { styled, css } from "@yak/react";',
      "const A = styled.div`",
      '  padding: ${({ $s }) => ($s === "s" ? "4px" : "8px")};',
      "  ${({ $on }) => { let x = 1; return $on && css`color: red;`; }}",
      "`;",
    ].join("\n");
    const { stderr } = yak(["debug", "-e", code]);
    expect(stderr.match(/^repl\.tsx:\d+/gm)).toEqual(["repl.tsx:3", "repl.tsx:4"]);
  });

  it("says so when dead code elimination leaves no code", () => {
    const declared = "const A = styled.div`color: red;`;";
    const note = "Nothing was exported or used";
    expect(yak(["debug", "-e", declared]).stderr).toContain(note);
    expect(yak(["debug", "-e", declared, "--no-dce"]).stderr).not.toContain(note);
    expect(yak(["debug", "-e", `${declared} console.log(1);`]).stderr).not.toContain(note);
    expect(yak(["debug", "-e", `export ${declared}`]).stderr).not.toContain(note);
  });

  it("exits with 1 and names the position of a compile error", () => {
    const { status, stderr } = yak(["debug", "src/compile-error.tsx"]);
    expect(status).toBe(1);
    expect(stderr).toMatch(/src\/compile-error\.tsx:5:\d+ {2}error {2}/);
  });

  it("reports columns of the snippet, not of the added import", () => {
    const { stderr } = yak(["debug", "-e", "const A = styled.div``; const x = ;"]);
    expect(stderr).toContain("repl.tsx:1:35  error");
  });

  it("exits with 2 and shows the npx command without @yak/react", () => {
    const { status, stderr } = yak(["debug", "a.tsx"], { cwd: empty });
    expect(status).toBe(2);
    expect(stderr).toContain("npx -p @yak/cli -p @yak/react");
  });
});

/**
 * A project whose compiler writes code that doesn't parse. The compiler is a stand-in for
 * the yak plugin, so the tests don't depend on a bug in yak: it writes the source as it is,
 * and its optimizer turns `(() => await b)()` into `await b`. Everything else is real.
 */
function createBrokenProject(): string {
  const folder = join(empty, "broken-compiler");
  const require = createRequire(import.meta.url);
  const addPackage = (name: string, json: object, files: Record<string, string>) => {
    const path = join(folder, "node_modules", name);
    mkdirSync(path, { recursive: true });
    const manifest = { name, version: "0.0.0", ...json };
    writeFileSync(join(path, "package.json"), JSON.stringify(manifest));
    for (const [file, code] of Object.entries(files)) writeFileSync(join(path, file), code);
  };
  const reExport = (name: string) =>
    `export * from ${JSON.stringify(import.meta.resolve(`@yak/react/${name}`))};`;
  addPackage(
    "@yak/react",
    {
      type: "module",
      exports: {
        ".": "./index.js",
        "./cross-file-resolver": "./cross-file-resolver.js",
        "./isolated-source-eval": "./isolated-source-eval.js",
      },
    },
    {
      "index.js": "",
      "cross-file-resolver.js": reExport("cross-file-resolver"),
      "isolated-source-eval.js": reExport("isolated-source-eval"),
    },
  );
  addPackage("@yak/swc", { main: "index.js" }, { "index.js": "" });
  addPackage(
    "@swc/core",
    { main: "index.js" },
    {
      "index.js": `exports.transform = async (code, options) => {
        if (!options.jsc.experimental.plugins) {
          return require(${JSON.stringify(require.resolve("@swc/core"))}).transform(code, options);
        }
        const optimized = code.replace("(() => await b)()", "await b");
        return { code: options.jsc.minify.compress ? optimized : code };
      };`,
    },
  );
  return folder;
}

describe("yak debug on a compiler that writes code that doesn't parse", () => {
  const cwd = createBrokenProject();

  it("prints the views unformatted, names the error and exits with 2", () => {
    const code = "/*YAK Extracted CSS:\n.a { color: red; }\n*/\nexport const   a = ++1;\n";
    const { status, stdout, stderr } = yak(["debug", "-", "--jsx", "--js", "--css"], {
      cwd,
      input: code,
    });
    expect(status).toBe(2);
    expect(stdout.match(/^export const   a = \+\+1;$/gm)).toHaveLength(2);
    expect(stdout).toContain(".a { color: red; }");
    expect(stderr).toMatch(/^yak wrote code that doesn't parse: .+ at 2:22 of the --jsx --no-dce/m);
    expect(stderr).not.toContain("yak crashed");
  });

  it("names the error when the optimizer removes it from the view", () => {
    const code = "export async function f(b) {\n  return (() => await b)();\n}\n";
    const { status, stdout, stderr } = yak(["debug", "-", "--jsx"], { cwd, input: code });
    expect(status).toBe(2);
    expect(stdout).toContain("return await b;");
    expect(stderr).toMatch(/doesn't parse: .+ at 2:17 of/);
  });
});

describe("yak debug --share", () => {
  it("names every option in the link, also the playground's defaults", () => {
    const { stdout } = yak(["debug", "src/Button.tsx", "--share"]);
    expect(stdout).toMatch(/&minify=1&comments=0&fold=1&dce=1$/m);
    const flags = ["--no-minify", "--comments", "--no-fold", "--no-dce"];
    const toggled = new URL(yak(["debug", "src/Button.tsx", "--share", ...flags]).stdout.trim());
    expect(optionsFromParams(toggled.searchParams)).toEqual({
      minify: false,
      showComments: true,
      foldStatic: false,
      deadCodeElimination: false,
    });
  });

  it("has the defaults of the playground", () => {
    expect(defaultDisplayOptions).toEqual(defaultOptions);
  });

  it("encodes the view, the file and its imports for the playground", () => {
    const { status, stdout, stderr } = yak(["debug", "src/Tokens.tsx", "--share", "--css"]);
    expect(status).toBe(0);
    const url = new URL(stdout.trim());
    expect(url.searchParams.get("output")).toBe("css");
    const { files } = decompressWithDictionary(url.searchParams.get("q")!);
    expect(Object.keys(files)).toEqual(["index", "tokens.yak", "theme"]);
    expect(files.index).toContain('from "./theme"');
    expect(stderr).toContain(
      "tabs: index (src/Tokens.tsx), tokens.yak (src/tokens.yak.ts), theme (src/theme.ts)",
    );
  });

  it("prints the link and the error of code that doesn't compile, and exits with 1", () => {
    const { status, stdout, stderr } = yak(["debug", "src/compile-error.tsx", "--share"]);
    expect(status).toBe(1);
    expect(stdout).toContain("https://yak.style/playground?q=");
    expect(stderr).toMatch(/src\/compile-error\.tsx:5:\d+ {2}error {2}/);
    expect(stderr).not.toContain("live preview");
  });

  it("keeps the packages that the playground loads, also those of Solid", () => {
    const code = 'import { styled } from "@yak/solid"; import { createSignal } from "solid-js";';
    const { status, stdout, stderr } = yak(["debug", "-e", code, "--share"]);
    expect(status).toBe(0);
    expect(stderr).not.toMatch(/warning|tabs:/);
    const { files } = decompressWithDictionary(new URL(stdout.trim()).searchParams.get("q")!);
    expect(Object.keys(files)).toEqual(["index"]);
  });

  it("notes when the preview has nothing to render", () => {
    const note = "no default export or export named App";
    const share = (code: string) => yak(["debug", "-e", code, "--share"]).stderr;
    expect(share("export const B = styled.p``;")).toContain(note);
    expect(share("const B = styled.p``; export default () => <B />;")).not.toContain(note);
    expect(
      share("const B = styled.p``; const Demo = () => <B />; export { Demo as App };"),
    ).not.toContain(note);
  });

  it("exits with 2 when the playground can't show every file", () => {
    const { status, stderr } = yak(["debug", "src/share/many.tsx", "--share"]);
    expect(status).toBe(2);
    expect(stderr).toContain("at most 4 files");
  });
});

describe("yak doctor", () => {
  it("reports lint and compile errors, one line per finding", () => {
    const { status, stdout } = yak(["doctor", "src/lint-error.tsx", "src/compile-error.tsx"]);
    expect(status).toBe(1);
    expect(stdout).toMatch(/^src\/lint-error\.tsx:4:3 {2}error .*@yak\/css-nesting-operator$/m);
    expect(stdout).toMatch(/^src\/compile-error\.tsx:5:\d+ {2}error .* compile$/m);
  });

  it("exits with 0 for warnings alone and for a clean file", () => {
    const warning = yak(["doctor", "src/warning.tsx"]);
    expect(warning.status).toBe(0);
    expect(warning.stdout).toContain("@yak/style-conditions");
    expect(yak(["doctor", "src/Button.tsx"]).stdout).toContain("no problems");
  });

  it("lints a whole project without compiling it, syntax errors included", () => {
    const { status, stdout } = yak(["doctor"]);
    expect(status).toBe(1);
    expect(stdout).toMatch(/^broken\/syntax\.tsx:1:\d+ {2}error .* syntax$/m);
    expect(stdout).toContain("src/lint-error.tsx");
    expect(stdout).not.toContain("compile-error.tsx");
  });

  it("compiles the files in a folder", () => {
    const { stdout } = yak(["doctor", "src"]);
    expect(stdout).toMatch(/compile-error\.tsx:5:\d+ .* compile$/m);
  });

  it("lints the files that .gitignore lists, but not node_modules or folders that start with a dot", () => {
    for (const folder of ["ignored", "node_modules", ".next"]) {
      mkdirSync(join(empty, folder));
      copyFileSync(join(project, "src/warning.tsx"), join(empty, folder, "warning.tsx"));
    }
    writeFileSync(join(empty, ".gitignore"), "ignored/\n");
    const named = yak(["doctor", "ignored"], { cwd: empty });
    expect(named.stdout).toMatch(/^ignored\/warning\.tsx:.*@yak\/style-conditions$/m);
    expect(named.stdout).toContain("in 1 file");
    // a.tsx and ignored/warning.tsx
    const all = yak(["doctor"], { cwd: empty });
    expect(all.stdout).toMatch(/^ignored\/warning\.tsx:.*@yak\/style-conditions$/m);
    expect(all.stdout).not.toMatch(/node_modules|\.next/);
    expect(all.stdout).toContain("in 2 files");
  });

  it("checks a snippet from stdin at the positions of the snippet", () => {
    const snippet = "export const Box = styled.div`\n  > span {\n    color: red;\n  }\n`;\n";
    const { status, stdout } = yak(["doctor", "-"], { input: snippet });
    expect(status).toBe(1);
    expect(stdout).toMatch(/^repl\.tsx:2:3 {2}error .*@yak\/css-nesting-operator$/m);
  });

  it("reports only the parse error of a broken template, not the errors yak-swc adds around it", () => {
    const snippet = 'const A = styled.div<{ $m?: number }>`\n  color: ${"red";\n`;\n';
    const doctor = yak(["doctor", "-"], { input: snippet });
    expect(doctor.stdout.match(/ error /g)).toHaveLength(1);
    expect(doctor.stdout).toMatch(/^repl\.tsx:2:\d+ {2}error .* syntax$/m);
    const debug = yak(["debug", "-"], { input: snippet });
    expect(debug.status).toBe(1);
    expect(debug.stderr.match(/ error /g)).toHaveLength(1);
  });

  it("shows only the compile error when a rule finds the same problem", () => {
    const snippet =
      'import { css, styled } from "@yak/react";\nconst m = () => css`margin: 0;`;\nexport const A = styled.div<{ $m: number }>`\n  ${({ $m }) => $m && m()}\n`;\n';
    const { status, stderr } = yak(["debug", "-"], { input: snippet });
    expect(status).toBe(1);
    expect(stderr).toMatch(/^repl\.tsx:4:\d+ {2}error {2}The call "m\(\)"/m);
    expect(stderr).not.toContain("@yak/styled-function-returns");
  });

  it("lints without @yak/react and says it skipped compiling", () => {
    const { status, stderr } = yak(["doctor", "a.tsx"], { cwd: empty });
    expect(status).toBe(0);
    expect(stderr).toContain("Skipped compiling");
  });
});
