/**
 * Formats what the commands print, in two shapes:
 *
 * - For a person at a terminal (a TTY): colors, syntax colors and a rule above each view.
 * - For agents and pipes: plain text. Each view starts with a comment that is valid in
 *   the view's language, so a reader can split the output on these lines:
 *
 * ```
 * // jsx: src/Button.tsx
 * <button className={"Button_Button_x1y2z3"} />
 *
 * /* css: src/Button.yak.css *\/
 * .Button_Button_x1y2z3 { color: red; }
 * ```
 *
 * `NO_COLOR` turns colors off and `FORCE_COLOR` turns them on, as in most CLIs.
 */
import { relative } from "node:path";
import {
  compile,
  cssFilename,
  type CompileRequest,
  type CompileResult,
  type Session,
} from "./compile.ts";
import type { DisplayOptions } from "./display.ts";
import { CompileError, ISSUES_URL, type Diagnostic } from "./errors.ts";
import { VIEWS } from "./flags.ts";
import type { Snippet } from "./input.ts";
import { lintPaths, lintSnippet, sortFindings, type Finding } from "./lint.ts";

export function supportsColor(stream: NodeJS.WriteStream): boolean {
  if (process.env.NO_COLOR) return false;
  if (process.env.FORCE_COLOR) return true;
  return Boolean(stream.isTTY) && process.env.TERM !== "dumb";
}

/** ANSI styles that turn into plain text when `enabled` is false */
function createStyles(enabled: boolean) {
  const style = (open: number, close: number) => (text: string) =>
    enabled ? `\x1b[${open}m${text}\x1b[${close}m` : text;
  return {
    bold: style(1, 22),
    dim: style(2, 22),
    underline: style(4, 24),
    red: style(31, 39),
    green: style(32, 39),
    yellow: style(33, 39),
    blue: style(34, 39),
    magenta: style(35, 39),
    cyan: style(36, 39),
    gray: style(90, 39),
    /** Blue and underlined, for a URL */
    link: (text: string) => (enabled ? `\x1b[34;4m${text}\x1b[24;39m` : text),
  };
}

export type Styles = ReturnType<typeof createStyles>;

export const stdoutStyles = (): Styles => createStyles(supportsColor(process.stdout));
export const stderrStyles = (): Styles => createStyles(supportsColor(process.stderr));
export const plainStyles: Styles = createStyles(false);

/** A path relative to the current directory, which is shorter in every message */
export function displayPath(path: string): string {
  const relativePath = relative(process.cwd(), path);
  return relativePath.startsWith("..") ? path : relativePath;
}

/**
 * The views as one string. A single view without a TTY gets no header, so
 * `yak debug a.tsx --css > a.css` writes a clean file.
 */
export function formatViews(
  result: CompileResult,
  files: { source: string; css: string },
  options: { tty: boolean; styles: Styles },
): string {
  const views = VIEWS.filter((view) => result[view] !== undefined);
  if (!options.tty && views.length === 1) return ensureNewline(result[views[0]]!);
  return views
    .map((view) => {
      const file = displayPath(view === "css" ? files.css : files.source);
      const code = ensureNewline(result[view]!);
      if (!options.tty) {
        const header = view === "css" ? `/* css: ${file} */` : `// ${view}: ${file}`;
        return `${header}\n${code}`;
      }
      const title = `${view.toUpperCase()}  ${file}`;
      return `${headerLine(title, options.styles.yellow, options.styles)}\n${highlight(code, view, options.styles)}`;
    })
    .join("\n");
}

/** The line above each view in a terminal: `── CSS  src/Button.yak.css ─────` */
function headerLine(title: string, color: (text: string) => string, styles: Styles): string {
  const rule = "─".repeat(Math.max(4, 56 - title.length));
  return color(`── ${styles.bold(title)} ${rule}`);
}

/**
 * The errors of a failed compile. A terminal gets a red header line where the views
 * would be, so the errors don't read as part of the output. Without a terminal they
 * stay one per line, see `formatDiagnostics`:
 *
 * ```
 * ── COMPILE ERROR  src/Button.tsx ────────────────────────
 * src/Button.tsx:5:14  error  Dynamic values in CSS properties must be wrapped ...
 * ```
 */
export function formatCompileFailure(
  filename: string,
  diagnostics: Diagnostic[],
  { styles, tty }: { styles: Styles; tty: boolean },
): string {
  const errors = formatDiagnostics(diagnostics, styles);
  if (!tty) return errors;
  return `${headerLine(`COMPILE ERROR  ${displayPath(filename)}`, styles.red, styles)}\n${errors}`;
}

/** Compile errors as `file:line:column  error  message`, one per line */
export function formatDiagnostics(diagnostics: Diagnostic[], styles: Styles): string {
  return diagnostics
    .map((diagnostic) => {
      const position = diagnostic.line > 0 ? `:${diagnostic.line}:${diagnostic.column}` : "";
      return `${styles.cyan(displayPath(diagnostic.file) + position)}  ${styles.red("error")}  ${diagnostic.message}\n`;
    })
    .join("");
}

/**
 * The line under unformatted views that says why they are unformatted, after a blank line
 * that keeps it apart from the last view. For formatted views it is empty:
 *
 * `yak wrote code that doesn't parse: Expression expected at 2:54 of the --jsx --no-dce view. ...`
 * `note: prettier can't format the code: Octal escape sequences are not allowed. (1:18)`
 */
export function formatUnformattedReason(
  { parseError: error, formatError }: CompileResult,
  styles: Styles,
): string {
  if (formatError) {
    return `\n${styles.yellow(`note: prettier can't format the code: ${formatError}`)}\n`;
  }
  if (!error) return "";
  const message = error.message.replace(/\.$/, "");
  return `\n${styles.red(`yak wrote code that doesn't parse: ${message} at ${error.line}:${error.column} of the --jsx --no-dce view. This is a bug in yak, please report it at ${ISSUES_URL}`)}\n`;
}

/**
 * The lint findings under the views of `yak debug`, without their messages: a message
 * can be a paragraph long and would push the views off the screen. The last line names
 * the command that shows the messages. No findings print nothing. In a terminal each line
 * starts with an emoji, so it doesn't read as one more line of the compiled code:
 *
 * ```
 * ⚠️ src/Box.tsx:4:3  warning  @yak/style-conditions
 * yak doctor src/Box.tsx shows how to fix them
 * ```
 */
export function formatLintLines(
  findings: Finding[],
  doctorCommand: string,
  { styles, tty }: { styles: Styles; tty: boolean },
) {
  if (findings.length === 0) return "";
  const positions = findings.map(
    (finding) => `${displayPath(finding.file)}:${finding.line}:${finding.column}`,
  );
  const width = Math.max(...positions.map((position) => position.length));
  const lines = findings.map((finding, index) => {
    const isError = finding.severity === "error";
    const color = isError ? styles.red : styles.yellow;
    const mark = tty ? (isError ? "❌ " : "⚠️ ") : "";
    return `${mark}${styles.cyan(positions[index].padEnd(width))}  ${color(finding.severity.padEnd(7))}  ${finding.rule}\n`;
  });
  return lines.join("") + styles.gray(`${doctorCommand} shows how to fix them\n`);
}

/**
 * The note under a JSX or JS view that dead code elimination left without any code, which
 * happens when a file only declares components: for "const A = styled.div`color: red;`"
 * the JSX view holds only `import "./repl.yak.css";`. For any other view it is empty.
 */
export function formatEmptyNote(
  result: CompileResult,
  { deadCodeElimination }: DisplayOptions,
  styles: Styles,
): string {
  const code = result.jsx ?? result.js;
  if (!deadCodeElimination || code === undefined) return "";
  if (code.replace(/^import ["'].*["'];$/gm, "").trim() !== "") return "";
  return styles.yellow(
    "\nNothing was exported or used so the dead code elimination removed everything\nYou can disable dead code elimination with: --no-dce\n",
  );
}

/** A file `yak debug` shows, or its snippet */
export type DebugTarget = { kind: "file"; filename: string } | ({ kind: "snippet" } & Snippet);

/** What the lint run of `yak debug` found */
export type DebugLint = {
  /**
   * The parse errors. When the compile fails too, they replace its errors: yak-swc
   * reports a broken template literal as errors in the valid code around it, like
   * "An object member cannot be declared optional" on `<{ $m?: number }>`
   */
  syntaxErrors: Finding[];
  /** The other findings, which `lintLines` formats */
  findings: Finding[];
  /** The command that shows the messages, like `yak doctor src/Box.tsx` */
  command: string;
  output: { styles: Styles; tty: boolean };
};

/**
 * The lint lines to print after the views, or after `compileErrors`. A finding on the
 * line of a compile error is left out: the compile error names the same problem.
 */
export function lintLines(lint: DebugLint, compileErrors: Diagnostic[] = []): string {
  const shown = new Set(compileErrors.map((error) => `${error.file}:${error.line}`));
  const findings = lint.findings.filter((finding) => !shown.has(`${finding.file}:${finding.line}`));
  return formatLintLines(findings, lint.command, lint.output);
}

/**
 * Lints what `yak debug` shows. A failing lint run finds nothing, so it never hides
 * the views. `yak doctor` reports the failure. `tty` is true when the lines go to a terminal.
 */
export async function lintForDebug(
  target: DebugTarget,
  output: { styles: Styles; tty: boolean },
): Promise<DebugLint> {
  let findings: Finding[];
  try {
    findings =
      target.kind === "file"
        ? (await lintPaths([target.filename])).findings
        : await lintSnippet(target);
  } catch {
    findings = [];
  }
  const command =
    target.kind === "file"
      ? `yak doctor ${displayPath(target.filename)}`
      : target.from === "eval"
        ? "yak doctor -e '<code>'"
        : "yak doctor -";
  findings = sortFindings(findings);
  return {
    syntaxErrors: findings.filter((finding) => finding.rule === "syntax"),
    findings: findings.filter((finding) => finding.rule !== "syntax"),
    command,
    output,
  };
}

/** The errors to show for a failed compile, see `DebugLint.syntaxErrors` */
export function compileErrorsToShow(error: CompileError, lint: DebugLint): Diagnostic[] {
  return lint.syntaxErrors.length > 0 ? lint.syntaxErrors : error.diagnostics;
}

/**
 * Compiles and formats the result for a terminal. `plain` holds the same views without
 * colors, for the clipboard. A problem in the code comes back as `failed`, formatted;
 * any other error goes up. Views that stay unformatted are no such problem: they come back with
 * the line of `formatUnformattedReason`. With `lint`, its lines follow the views.
 */
export async function compileForTerminal(
  session: Session,
  request: CompileRequest,
  lint?: Promise<DebugLint>,
): Promise<{ failed: boolean; text: string; plain: string }> {
  const styles = stdoutStyles();
  // Started before the compile, so both run at the same time
  const linting = lint ?? Promise.resolve(undefined);
  try {
    const result = await compile(session, request);
    const files = { source: request.filename, css: cssFilename(request.filename) };
    const found = await linting;
    const lines = found ? lintLines(found) : "";
    const views = formatViews(result, files, { tty: true, styles });
    const reason = formatUnformattedReason(result, styles);
    return {
      failed: false,
      text: views + reason + (lines ? `\n${lines}` : ""),
      plain: formatViews(result, files, { tty: false, styles: plainStyles }),
    };
  } catch (error) {
    if (!(error instanceof CompileError)) throw error;
    const found = await linting;
    const shown = found ? compileErrorsToShow(error, found) : error.diagnostics;
    const errors = formatCompileFailure(request.filename, shown, { styles, tty: true });
    const lines = found ? lintLines(found, shown) : "";
    return { failed: true, text: errors + (lines ? `\n${lines}` : ""), plain: "" };
  }
}

/**
 * Copies text with the OSC 52 escape sequence: the terminal puts it on the clipboard.
 * It needs no clipboard program and also works over SSH.
 */
export function copyToClipboard(text: string) {
  process.stdout.write(`\x1b]52;c;${Buffer.from(text).toString("base64")}\x07`);
}

function ensureNewline(text: string): string {
  return text.endsWith("\n") ? text : text + "\n";
}

/**
 * Minimal, very fast syntax colors for the common TSX and CSS that yak prints. Regexes
 * instead of a parser: a wrong color in a rare case only costs looks, and plain text
 * output for agents never runs this. Each named group is one kind of token, and the
 * first group in the pattern wins:
 *
 * ```
 * <Button data-testid="a" onClick={() => setOpen(true)} />
 *  tag    attribute    string       function  literal
 * ```
 */
function highlight(code: string, view: string, styles: Styles): string {
  const colors: Record<string, (text: string) => string> = {
    comment: styles.gray,
    string: styles.green,
    keyword: styles.magenta,
    atRule: styles.magenta,
    tag: styles.red,
    selector: styles.red,
    attribute: styles.yellow,
    literal: styles.yellow,
    key: styles.cyan,
    property: styles.cyan,
    call: styles.blue,
  };
  const isCss = view === "css";
  return code.replace(isCss ? CSS_TOKENS : JS_TOKENS, (match, ...args) => {
    const groups: Record<string, string | undefined> = args.at(-1);
    const kind = Object.keys(groups).find((name) => groups[name] !== undefined);
    // `var(` is a keyword in JS and a function in CSS
    if (!isCss && (kind === "word" || kind === "call")) {
      if (JS_KEYWORDS.test(match)) return colors.keyword(match);
      if (kind === "word") return LITERALS.test(match) ? colors.literal(match) : match;
    }
    return kind ? colors[kind](match) : match;
  });
}

const JS_KEYWORDS =
  /^(?:import|export|from|as|default|const|let|var|function|return|if|else|new|typeof|void|async|await|class|extends|of|in)$/;

const LITERALS = /^(?:true|false|null|undefined)$/;

const JS_TOKENS = new RegExp(
  [
    /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)/,
    /(?<string>"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)/,
    /** `<Button` and `</Button`, but not `a < b`, which prettier writes with spaces */
    /(?<=<\/?)(?<tag>[A-Za-z][\w.]*)/,
    /** `data-testid=` in JSX, but not `a = b`, `==` or `=>` */
    /(?<attribute>[A-Za-z_$][\w$-]*)(?==[^=>])/,
    /** `displayName:` in an object, but not `a ? b : c`, which prettier writes with spaces */
    /(?<key>[A-Za-z_$][\w$]*)(?=:\s)/,
    /(?<literal>\b\d[\w.]*)/,
    /(?<call>[A-Za-z_$][\w$]*)(?=\()/,
    /(?<word>[A-Za-z_$][\w$]*)/,
  ]
    .map((part) => part.source)
    .join("|"),
  "g",
);

const CSS_TOKENS = new RegExp(
  [
    /(?<comment>\/\*[\s\S]*?\*\/)/,
    /(?<string>"[^"\n]*"|'[^'\n]*')/,
    /(?<atRule>@[\w-]+)/,
    /** A line that opens a block: `.yWKmiis {` or `&:hover {` */
    /(?<=^[ \t]*)(?<selector>[^\s{}@][^{}\n;]*?)(?=[ \t]*\{)/,
    /** The first word of a line followed by a colon: `color:` but not `a:hover` */
    /(?<=^[ \t]*)(?<property>[\w-]+)(?=[ \t]*:(?![\w:]))/,
    /(?<literal>#[\da-fA-F]{3,8}\b|\b\d[\d.]*[a-z%]*)/,
    /(?<call>[\w-]+)(?=\()/,
  ]
    .map((part) => part.source)
    .join("|"),
  "gm",
);
