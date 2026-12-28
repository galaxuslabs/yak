/**
 * Compiles one file with the project's compiler and returns the views of `yak debug`:
 *
 * ```
 * yak debug src/Button.tsx
 *   jsx: <button className={"Button_Button_x1y2z3"}>...</button>
 *   css: .Button_Button_x1y2z3 { color: red; }
 * ```
 *
 * Each view is its own compile, see `DisplayOutput` in display.ts. The CSS then goes
 * through `@yak/react`'s cross-file resolver, which replaces the placeholders yak-swc
 * leaves for imported values: `--yak-css-import: url("./theme:colors:primary")` becomes
 * `#f00`.
 */
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join } from "node:path";
import type { Options } from "@swc/core";
import type { Evaluator } from "@yak/react/isolated-source-eval";
import type { Compiler } from "./compiler.ts";
import {
  cleanView,
  extractCss,
  finishView,
  swcOptions,
  yakConfig,
  type DisplayOptions,
  type DisplayOutput,
} from "./display.ts";
import { CompileError, type Diagnostic } from "./errors.ts";
import type { Bundler, View } from "./flags.ts";
import { snippetColumn } from "./input.ts";
import { resolveModule } from "./resolveModule.ts";

/**
 * The CSS import that yak-swc writes for each bundler, the same as the loaders configure.
 * vite is the default because its import is the easiest to read: `import "./Button.yak.css"`.
 */
const IMPORT_MODES: Record<Bundler, { value: string; encoding: "None" | "Base64" }> = {
  vite: { value: "./{{__BASE_NAME__}}.yak.css", encoding: "None" },
  webpack: {
    value: "./{{__BASE_NAME__}}.yak.css!=!./{{__BASE_NAME__}}?./{{__BASE_NAME__}}.yak.css",
    encoding: "None",
  },
  turbopack: { value: "data:text/css;base64,", encoding: "Base64" },
};

/**
 * @swc/core caches the compiled wasm plugin in `.swc/` below the current folder. The CLI
 * runs in the user's project, so the cache goes to the temp folder instead.
 */
const SWC_CACHE = join(tmpdir(), "yak-cli-swc-cache");

export type CompileRequest = {
  /** The source, of a file or of a snippet */
  code: string;
  /** Absolute path. A snippet gets a path that need not exist, like `<cwd>/repl.tsx` */
  filename: string;
  /** The options of the playground menu, like `minify` */
  options: DisplayOptions;
  /** Decides the CSS import line, see `IMPORT_MODES` */
  bundler: Bundler;
  /** The views to return. The CSS copy compiles even without "css", see `compile` */
  views: View[];
  /** Skip the cross-file resolver and show the CSS as yak-swc emits it */
  raw?: boolean;
  /**
   * Characters added in front of the first line, like the import that autoImport.ts
   * adds to a snippet. Errors on the first line move back by this many columns.
   */
  prefixLength?: number;
};

export type CompileResult = Partial<Record<View, string>> & {
  /** Set when the code that yak wrote doesn't parse, see `findParseError` */
  parseError?: Diagnostic;
  /** Set when prettier refuses a view, which then stays unformatted, see `finish` */
  formatError?: string;
};

/**
 * Holds what several compiles share: the evaluator for `.yak.ts` files. It runs worker
 * threads, so it starts only when a file imports a `.yak.ts` file, and `dispose()` must
 * stop it before the process can exit.
 */
export function createSession(compiler: Compiler) {
  let evaluator: Promise<Evaluator> | undefined;
  return {
    compiler,
    async evaluate(path: string): Promise<Record<string, unknown>> {
      evaluator ??= compiler.createEvaluator();
      const result = await (await evaluator).evaluate(path);
      if (!result.ok) throw new Error(result.error.message);
      return result.value;
    },
    /** Forgets every `.yak.ts` value, so the next compile reads edited files again */
    async invalidate() {
      if (evaluator) (await evaluator).invalidateAll();
    },
    async dispose() {
      if (evaluator) await (await evaluator).dispose();
    },
  };
}

export type Session = ReturnType<typeof createSession>;

/**
 * Throws a `CompileError` for a problem in the code. Any other error, like a plugin that
 * fails to load, is a problem with the setup and goes up unchanged.
 *
 * When yak writes code that doesn't parse, the result holds the views unformatted,
 * because prettier formats only code that parses, and the error as `parseError`.
 */
export async function compile(session: Session, request: CompileRequest): Promise<CompileResult> {
  const { basePath } = session.compiler;
  const run = (code: string, filename: string, output: DisplayOutput) =>
    transform(session.compiler, code, filename, output, request, basePath).catch((error) => {
      const diagnostics = parseSwcError(error);
      if (diagnostics.length === 0) throw error;
      throw new CompileError(diagnostics.map((diagnostic) => shift(diagnostic, request)));
    });

  const views = request.views.filter((view) => view !== "css");
  // The CSS copy always compiles, so a compile error shows up even when only JSX is asked for
  const [cssCopy, ...compiled] = await Promise.all([
    run(request.code, request.filename, "css"),
    ...views.map((view) => run(request.code, request.filename, view)),
  ]);
  const parseError = await findParseError(session.compiler, cssCopy.code, request);
  const result: CompileResult = { parseError };
  for (const [index, view] of views.entries()) {
    result[view] = await finish(compiled[index].code, request.options, result);
  }
  if (request.views.includes("css")) {
    const css = extractCss(cssCopy.code);
    result.css = request.raw ? css : await resolveCss(session, request, css, run);
  }
  return result;
}

/**
 * The code of one view, formatted if prettier can read it. Prettier refuses some code that
 * SWC and bundlers accept, like the octal escape in `"\\08"`. Such a view stays
 * unformatted, and the reason goes into `result.formatError`.
 */
async function finish(
  code: string,
  options: DisplayOptions,
  result: CompileResult,
): Promise<string> {
  if (result.parseError) return cleanView(code, options);
  try {
    return await finishView(code, options);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    result.formatError = error.message.split("\n", 1)[0];
    return cleanView(code, options);
  }
}

function transform(
  compiler: Compiler,
  code: string,
  filename: string,
  output: DisplayOutput,
  request: CompileRequest,
  basePath: string,
) {
  const options = swcOptions(filename, output, request.options);
  const plugin = {
    ...yakConfig(request.options, basePath),
    strictCssProp: true,
    importMode: IMPORT_MODES[request.bundler],
  };
  // swcOptions returns plain strings where @swc/core's types want its literal unions
  return compiler.transform(code, {
    ...options,
    // A project's .swcrc can hold settings that conflict with these, like `env`
    swcrc: false,
    jsc: {
      ...options.jsc,
      experimental: {
        ...options.jsc.experimental,
        cacheRoot: SWC_CACHE,
        plugins: [[compiler.yakSwcPath, plugin]],
      },
    },
  } as Options);
}

/**
 * The first syntax error in the code that yak wrote, like `++1` for a user's `++$step`.
 * It always comes from a bug in yak, because yak only compiles source that parses.
 *
 * It reads the CSS copy, which no optimizer touched. The views can hide the error: dead
 * code elimination inlines the arrow function of `((a) => <p>{await b}</p>)(c)`, whose
 * `await` is not allowed there. With dead code elimination off, the JSX view is the same
 * code, so the position points into that view.
 *
 * The check is a compile without the yak plugin, with the parser of the source file. It is
 * faster than `parse` of `@swc/core`, which copies the whole syntax tree to JavaScript.
 * Prettier can't do this check, because it accepts code like that `await`.
 */
async function findParseError(
  compiler: Compiler,
  cssCopy: string,
  { filename, options }: CompileRequest,
): Promise<Diagnostic | undefined> {
  const code = cleanView(cssCopy, { ...options, deadCodeElimination: false });
  try {
    await compiler.transform(code, {
      ...swcOptions(filename, "css", options),
      swcrc: false,
    } as Options);
    return undefined;
  } catch (error) {
    const [parseError] = parseSwcError(error);
    if (!parseError) throw error;
    return parseError;
  }
}

/**
 * Replaces the placeholders for imported values with the values, as the bundler loaders do.
 * Every failure here comes from the code, like an import of a missing file or a `.yak.ts`
 * file that throws, so it becomes a `CompileError`.
 */
async function resolveCss(
  session: Session,
  request: CompileRequest,
  css: string,
  run: (code: string, filename: string, output: DisplayOutput) => Promise<{ code: string }>,
): Promise<string> {
  const { crossFile } = session.compiler;
  const parseContext = {
    cache: { parse: new Map() },
    extractExports: async (path: string) => crossFile.parseExports(await readFile(path, "utf8")),
    getTransformed: async (path: string) => run(await readFile(path, "utf8"), path, "css"),
    evaluateYakModule: (path: string) => session.evaluate(path),
  };
  try {
    const { resolved } = await crossFile.resolveCrossFileConstant(
      {
        parse: (path) => crossFile.parseModule(parseContext, path),
        resolve: (specifier, importer) => {
          const file = resolveModule(specifier, importer);
          if (!file) throw new Error(`Can't resolve "${specifier}" from ${importer}`);
          return file;
        },
      },
      request.filename,
      css,
    );
    return resolved;
  } catch (error) {
    if (error instanceof CompileError) throw error;
    const message = error instanceof Error ? error.message : String(error);
    // The resolver puts each cause on its own line, but every error prints as one line
    const oneLine = message.trim().replace(/\s*\n\s*/g, " ");
    throw new CompileError([{ file: request.filename, line: 0, column: 0, message: oneLine }]);
  }
}

/** The name of the CSS file the bundler gets for a source file: src/Button.tsx gets src/Button.yak.css */
export function cssFilename(filename: string): string {
  return join(dirname(filename), basename(filename, extname(filename)) + ".yak.css");
}

/** Moves an error on the first line back by the characters added in front of it */
function shift(diagnostic: Diagnostic, request: CompileRequest): Diagnostic {
  if (diagnostic.file !== request.filename) return diagnostic;
  const column = snippetColumn(diagnostic.line, diagnostic.column, request.prefixLength ?? 0);
  return { ...diagnostic, column };
}

/**
 * Reads the errors out of an SWC error message. Each error names its position in a
 * code frame, which marks the exact column. SWC prints the frame in ASCII, or with
 * colors and box characters when it runs in a terminal:
 *
 * ```
 *   x Dynamic values in CSS properties must be wrapped     × Dynamic values ...
 *   | Example: ${() => getValue()}                         │ Example: ...
 *    ,-[/src/bad.tsx:5:1]                                  ╭─[/src/bad.tsx:5:1]
 *  5 |   z-index: ${getZIndex()};                        5 │   z-index: ${getZIndex()};
 *    :              ^^^^^^^^^^^                            ·              ───────────
 * ```
 *
 * Returns no errors for a message without that shape, like a plugin that fails to load.
 */
export function parseSwcError(error: unknown): Diagnostic[] {
  const text = (error instanceof Error ? error.message : String(error)).replace(ANSI, "");
  return text
    .split(/^\s*[x×] (?=\S)/m)
    .slice(1)
    .flatMap((block) => {
      const location = block.match(/(?:,-|╭─)\[(.+):(\d+):(\d+)\]/);
      if (!location) return [];
      const lines = block.split("\n");
      const message = [lines[0], ...takeWhile(lines.slice(1), (line) => /^\s*[|│]/.test(line))]
        .map((line) => line.replace(/^\s*[|│]\s?/, "").trim())
        .join(" ");
      return [
        {
          file: location[1],
          line: Number(location[2]),
          column: markedColumn(lines) ?? Number(location[3]),
          message,
        },
      ];
    });
}

const ANSI = /\x1b\[[\d;]*m/g;

/**
 * The column the marker line points at. It has the same gutter as the code lines,
 * " 5 │ code" and "   · ───", so the code starts two characters after `:` or `·`.
 */
function markedColumn(lines: string[]): number | null {
  const markerLine = lines.find((line) => /^\s*[:·]\s*[\^─┬]/.test(line));
  if (!markerLine) return null;
  const codeStart = markerLine.search(/[:·]/) + 2;
  return markerLine.search(/[\^─┬]/) - codeStart + 1;
}

function takeWhile<T>(items: T[], predicate: (item: T) => boolean): T[] {
  const index = items.findIndex((item) => !predicate(item));
  return index === -1 ? items : items.slice(0, index);
}
