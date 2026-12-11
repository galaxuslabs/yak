/**
 * Turns one source file into the views that `yak debug` and the playground show:
 *
 * ```tsx
 * const Title = styled.h1`color: red;`;       // what the user wrote
 * <Title>Hi</Title>
 *
 * <h1 className={"index_Title_x1y2z3"}>Hi</h1> // the JSX view: yak applied, JSX kept
 * jsx("h1", { className: "index_Title_x1y2z3" }) // the JS view: JSX compiled too
 * ```
 *
 * The CSS view comes from a third compile, see the `"css"` member of `DisplayOutput`.
 *
 * This module only builds options and cleans up output. It runs no compiler, so the
 * CLI can pass the user's `@swc/core` and the playground its wasm build. It imports
 * nothing from Node, so it also runs in a browser.
 *
 * Words used in this file:
 * - view: one of the outputs a person reads, JSX, JS or CSS
 * - display copy: a compile whose output a person reads, never a bundler
 */
import * as prettier from "prettier/standalone";
import * as estreePlugin from "prettier/plugins/estree";
import * as typescriptParser from "prettier/plugins/typescript";

/** The options of the playground menu, with the names of the playground state */
export type DisplayOptions = {
  /** Short hashed class names, as in production */
  minify: boolean;
  /**
   * Show the comments the compiler adds, like `/*YAK Extracted CSS:` and `/*#__PURE__*\/`.
   * The comments of the source always stay.
   */
  showComments: boolean;
  /**
   * Turn the usages of styled components in JSX into plain elements: `<Box />` becomes
   * `<div className="..." />`. It only decides about usages. The declaration folds either
   * way: `styled.div` with a dynamic style becomes `__yak_div(<number>, fn)`.
   */
  foldStatic: boolean;
  /**
   * Remove unused code and conditions with a known result, as a minifier does. This
   * happens after yak: without it the views show what yak wrote
   */
  deadCodeElimination: boolean;
};

/** The query parameter of each option in a playground share link: `minify=1&comments=0&fold=1&dce=1` */
export const optionParams: Record<keyof DisplayOptions, string> = {
  minify: "minify",
  showComments: "comments",
  foldStatic: "fold",
  deadCodeElimination: "dce",
};

/**
 * The defaults of `yak debug`, the same as in the playground menu. They show the production build:
 *
 * - `minify` and `deadCodeElimination` are on, so the output matches what ships to users
 * - `showComments` is off: the `/*YAK Extracted CSS:` comments repeat the CSS view and fill an agent's context.
 *   The comments of the source stay
 */
export const defaultDisplayOptions: DisplayOptions = {
  minify: true,
  showComments: false,
  foldStatic: true,
  deadCodeElimination: true,
};

/** The output a compile is for */
export type DisplayOutput =
  /** The JSX view: yak applied, JSX kept */
  | "jsx"
  /** The JS view: JSX compiled with yak's JSX runtime for the css prop */
  | "js"
  /**
   * The copy the CSS is read from. It keeps every comment, because the compiler puts
   * the CSS of a component in a comment on its declaration, and it never runs the
   * minifier, which would remove an unused declaration together with its comment.
   */
  | "css";

/**
 * The SWC options for one output. The yak plugin is not part of them: the CLI adds it
 * under `jsc.experimental.plugins`, the playground's wasm takes its config as a
 * separate argument. `yakConfig` builds that config.
 */
export function swcOptions(filename: string, output: DisplayOutput, options: DisplayOptions) {
  const compress = output !== "css" && options.deadCodeElimination ? DEAD_CODE_ELIMINATION : false;
  return {
    filename,
    isModule: true,
    /** Only class names are minified, by the yak option `minify` */
    minify: false,
    jsc: {
      parser: parserFor(filename),
      target: "es2022" as const,
      loose: false,
      minify: { compress, mangle: false },
      /** `finishView` removes the compiler comments unless `showComments` is on */
      preserveAllComments: true,
      transform: {
        /** "preserve" still runs the yak transform, it only leaves the JSX as it is */
        react: {
          runtime: output === "js" ? ("automatic" as const) : ("preserve" as const),
          importSource: "@yak/react",
        },
      },
      experimental: {
        /** Keeps `import data from "./data.json" with { type: "json" }` intact */
        keepImportAttributes: true,
      },
    },
  };
}

/** The yak plugin config for the display options. `basePath` makes class names stable. */
export function yakConfig(options: DisplayOptions, basePath: string) {
  return {
    basePath,
    minify: options.minify,
    displayNames: !options.minify,
    foldStatic: options.foldStatic,
  };
}

/** Cleans up the code of a display copy and formats it with prettier */
export async function finishView(code: string, options: DisplayOptions): Promise<string> {
  return separateStatements(await formatCode(cleanView(code, options)));
}

/** Cleans up the code of a display copy without formatting it, which also works on code that doesn't parse */
export function cleanView(code: string, options: DisplayOptions): string {
  const cleaned = removeUnusedYakImports(code, options);
  return options.showComments ? cleaned : cleaned.replace(COMPILER_COMMENT, "");
}

/**
 * The comments the compiler adds: the CSS of each component, which the CSS view shows,
 * and the annotations that tell a minifier a call has no side effects
 */
const COMPILER_COMMENT = /\/\*(?:YAK |[#@]__PURE__)[\s\S]*?\*\/[^\S\n]*/g;

/**
 * Puts a blank line between top-level statements, but not between imports. SWC drops
 * the blank lines of the source and prettier only keeps blank lines that exist:
 *
 * ```
 * import { a } from "a";
 * import { b } from "b";
 *
 * const A = styled.div("ya");
 *
 * // A comment stays above its statement
 * export const B = () => <A />;
 * ```
 */
export function separateStatements(code: string): string {
  let previousStart = "";
  return code
    .split("\n")
    .map((line, index, lines) => {
      const previous = lines[index - 1];
      const startsStatement = index === 0 || (/^[^\s})\]]/.test(line) && /[;}]$/.test(previous));
      if (!startsStatement) return line;
      const bothImports = previousStart.startsWith("import") && line.startsWith("import");
      previousStart = line;
      return index === 0 || bothImports ? line : `\n${line}`;
    })
    .join("\n");
}

/**
 * Drops the yak imports that dead code elimination leaves without bindings, see
 * `UNUSED_YAK_IMPORT`. Without dead code elimination the code stays as it is.
 */
export function removeUnusedYakImports(code: string, options: DisplayOptions): string {
  return options.deadCodeElimination ? code.replace(UNUSED_YAK_IMPORT, "") : code;
}

export function formatCode(code: string): Promise<string> {
  return prettier.format(code, { parser: "typescript", plugins: [typescriptParser, estreePlugin] });
}

/** Reads the CSS that the compiler put into comments: `/*YAK Extracted CSS:\n.a {}\n*\/` */
export function extractCss(code: string): string {
  return code
    .split(CSS_COMMENT_START)
    .slice(1)
    .map((part) => part.split("*/")[0])
    .join("");
}

const CSS_COMMENT_START = "/*YAK Extracted CSS:\n";

function parserFor(filename: string) {
  if (/\.[cm]?tsx$/.test(filename)) return { syntax: "typescript" as const, tsx: true };
  if (/\.[cm]?ts$/.test(filename)) return { syntax: "typescript" as const, tsx: false };
  return { syntax: "ecmascript" as const, jsx: true };
}

/**
 * A yak import without bindings, which the minifier leaves behind once it removes every use:
 * `import { css } from "@yak/react/internal";` becomes `import "@yak/react/internal";`.
 * Both packages set `"sideEffects": false`, so a bundler removes an import once no binding
 * of it is used. SWC compiles one file and cannot read that flag, so the views drop these lines.
 * The `.yak.css` import stays, because a bundler keeps CSS imports for their side effect.
 */
const UNUSED_YAK_IMPORT = /^import\s*(["'])@yak\/(?:react|solid)(?:\/internal)?\1;?[^\S\n]*\n?/gm;

/**
 * The compress passes that remove code, without those that rewrite the rest into a shorter
 * but harder to read form: `className={"y" + (void 0 === "l" ? " y1" : " y2")}` becomes
 * `className={"y y2"}`, and a component that no JSX uses any more disappears.
 * `compress: true` would also inline functions and constants, write `false` as `!1` and
 * turn `const` into `let`, so the output would no longer look like the source.
 */
const DEAD_CODE_ELIMINATION = {
  defaults: false,
  dead_code: true,
  evaluate: true,
  conditionals: true,
  booleans: false,
  comparisons: true,
  unused: true,
  toplevel: true,
  side_effects: true,
  const_to_let: false,
};
