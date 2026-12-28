/**
 * `yak debug`: prints what yak compiles a file or a snippet to, then exits.
 *
 * ```
 * yak debug src/Button.tsx          # JSX and CSS views
 * yak debug src/Button.tsx --css    # only the CSS, without a header when piped
 * yak debug -e 'const A = styled.div`color: red;`'
 * yak debug - < snippet.tsx
 * yak debug src/Button.tsx --watch  # recompiles on save, keys toggle the options
 * ```
 *
 * The line that names the compiler, notes and warnings go to stderr, so stdout holds
 * only the views.
 */
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { compile, createSession, cssFilename } from "./compile.ts";
import { loadCompiler, requireCompiler, type Compiler } from "./compiler.ts";
import {
  CompileError,
  EXIT_CODE_PROBLEM,
  EXIT_OK,
  EXIT_USAGE,
  UsageError,
  type Diagnostic,
} from "./errors.ts";
import { displayFlags, readDisplayFlags, type Display } from "./flags.ts";
import { addedImportNote, readSnippet } from "./input.ts";
import {
  compileErrorsToShow,
  formatCompileFailure,
  formatEmptyNote,
  formatUnformattedReason,
  formatViews,
  lintForDebug,
  lintLines,
  stderrStyles,
  stdoutStyles,
  type DebugTarget,
} from "./output.ts";
import { printShareLink } from "./share.ts";
import { watchFile } from "./watch.ts";

export const debugHelp = `Usage: yak debug <file> [options]
       yak debug -e '<code>' [options]
       yak debug - [options]           read the code from stdin

Prints the JSX and CSS that yak compiles the code to, then exits. By default the JSX
is optimized after yak, as a minifier does. --no-dce shows what yak wrote.

Views, any of which replaces the default of JSX and CSS:
  --jsx                 JSX with yak applied
  --js                  JS with the JSX compiled too
  --css                 the CSS the bundler gets

Options, the same as in the playground and with the same defaults, which show the
production build:
  --no-minify           readable class names and display names, as in development
  --comments            show the comments the compiler adds, like the CSS of each component
  --no-fold             keep styled components in JSX instead of turning their usages
                        into plain elements. A declaration still folds to a call
                        like __yak_div(<number>, fn)
  --no-dce              keep unused code and conditions with a known result,
                        which shows what yak wrote

  --watch               recompile when the file changes, needs a terminal
  --share               print a yak.style playground link on stdout instead of the views,
                        with the file, its imports and a live preview, and open it
                        in the browser when a terminal is attached. The playground
                        will try to render the default export or an export named
                        App in the preview

A snippet compiles as ./repl.tsx. When it uses styled, css or keyframes
without importing them, yak adds the import.

The yak lint rules run too. Their findings print on stderr after the views, by rule
name only: yak doctor shows the messages. They don't change the exit code.

When yak writes code that doesn't parse, which is a bug in yak, the JSX and JS print
unformatted, stderr names the error and the exit code is 2.`;

export async function runDebug(args: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    allowNegative: true,
    options: {
      ...displayFlags,
      eval: { type: "string", short: "e" },
      watch: { type: "boolean" },
      share: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    process.stdout.write(debugHelp + "\n");
    return EXIT_OK;
  }
  const display = readDisplayFlags(values);
  const input = await readInput(positionals, values.eval);
  if (input.kind === "snippet") process.stderr.write(stderrStyles().gray(addedImportNote(input)));
  if (values.share) return share(input, display);
  if (values.watch) {
    if (input.kind !== "file") throw new UsageError("--watch needs a file, not a snippet");
    return watchFile(await requireCompiler("debug"), input.filename, display);
  }

  const session = createSession(await requireCompiler("debug"));
  // The lint runs while the code compiles, and its lines print after the views
  const stderr = { styles: stderrStyles(), tty: Boolean(process.stderr.isTTY) };
  const lint = lintForDebug(input, stderr);
  let compileErrors: Diagnostic[] = [];
  try {
    const result = await compile(session, { ...display, ...input });
    if (!/@yak\//.test(input.code)) {
      process.stderr.write(stderrStyles().yellow("note: the code imports nothing from @yak\n"));
    }
    const files = { source: input.filename, css: cssFilename(input.filename) };
    const tty = Boolean(process.stdout.isTTY);
    process.stdout.write(formatViews(result, files, { tty, styles: stdoutStyles() }));
    process.stderr.write(formatUnformattedReason(result, stderr.styles));
    process.stderr.write(formatEmptyNote(result, display.options, stderr.styles));
    return result.parseError ? EXIT_USAGE : EXIT_OK;
  } catch (error) {
    if (!(error instanceof CompileError)) throw error;
    compileErrors = compileErrorsToShow(error, await lint);
    process.stderr.write(formatCompileFailure(input.filename, compileErrors, stderr));
    return EXIT_CODE_PROBLEM;
  } finally {
    // A blank line keeps the findings apart from the last view, as in --watch
    const lines = lintLines(await lint, compileErrors);
    if (lines) process.stderr.write(`\n${lines}`);
    await session.dispose();
  }
}

type Input = DebugTarget & { code: string };

/**
 * Prints the playground link, also for code that doesn't compile: people share that to ask
 * for help. The compile errors follow the link. Without `@yak/react` there is no compiler
 * to find them, and the link still works.
 */
async function share(input: Input, display: Display): Promise<number> {
  const compiler = await loadCompiler(process.cwd());
  const errors = compiler ? await findCompileErrors(compiler, input, display) : [];
  printShareLink(input, display.options, display.views[0], errors.length === 0);
  const stderr = { styles: stderrStyles(), tty: Boolean(process.stderr.isTTY) };
  if (errors.length === 0) return EXIT_OK;
  process.stderr.write(formatCompileFailure(input.filename, errors, stderr));
  return EXIT_CODE_PROBLEM;
}

async function findCompileErrors(
  compiler: Compiler,
  input: Input,
  display: Display,
): Promise<Diagnostic[]> {
  const session = createSession(compiler);
  try {
    // Only the CSS view: every compile error shows up there
    await compile(session, { ...display, ...input, views: ["css"] });
    return [];
  } catch (error) {
    if (!(error instanceof CompileError)) throw error;
    const lint = await lintForDebug(input, { styles: stderrStyles(), tty: false });
    return compileErrorsToShow(error, lint);
  } finally {
    await session.dispose();
  }
}

async function readInput(positionals: string[], evalCode: string | undefined): Promise<Input> {
  const snippet = await readSnippet("debug", positionals, evalCode);
  if (snippet) return { kind: "snippet", ...snippet };
  if (positionals.length !== 1) {
    throw new UsageError(
      positionals.length === 0
        ? "yak debug needs a file, -e '<code>' or - to read stdin. See yak debug --help"
        : `yak debug takes one file, got ${positionals.length}`,
    );
  }
  const filename = resolve(positionals[0]);
  try {
    return { kind: "file", filename, code: await readFile(filename, "utf8") };
  } catch {
    throw new UsageError(`Can't read ${positionals[0]}`);
  }
}
