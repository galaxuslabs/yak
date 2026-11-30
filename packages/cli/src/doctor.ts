/**
 * `yak doctor`: checks code with the rules of `@yak/eslint-plugin`, see lint.ts, and
 * compiles it.
 *
 * ```
 * yak doctor src/Button.tsx   # lint and compile the file
 * yak doctor src              # lint and compile the files in the folder
 * yak doctor                  # lint every file below the current folder
 * yak doctor -e '<code>'      # lint and compile a snippet, - reads it from stdin
 * ```
 *
 * Compiling catches what the rules can't see, like a mixin imported from another file.
 * A whole project only gets linted: compiling every file would take too long.
 */
import { existsSync, globSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compile, createSession } from "./compile.ts";
import { loadCompiler, type Compiler } from "./compiler.ts";
import { defaultDisplayOptions } from "./display.ts";
import { CompileError, EXIT_CODE_PROBLEM, EXIT_OK, UsageError } from "./errors.ts";
import { addedImportNote, readSnippet, type Snippet } from "./input.ts";
import { lintPaths, lintSnippet, sortFindings, type Finding } from "./lint.ts";
import { displayPath, stderrStyles, stdoutStyles, type Styles } from "./output.ts";

export const doctorHelp = `Usage: yak doctor [files or folders...]
       yak doctor -e '<code>'
       yak doctor -                    read the code from stdin

Checks code with the recommended rules of @yak/eslint-plugin. It also compiles the
files you name and the files in the folders you name, which finds errors the rules
can't see. Without arguments, yak doctor lints every file below the current folder.
It checks gitignored files too, and skips node_modules and folders that start with a
dot. It doesn't check types: run tsc --noEmit for that.

A snippet compiles as ./repl.tsx, with the import of styled, css or keyframes added
when it leaves that out, as in yak debug.

Exits with 1 when it finds an error. Warnings alone exit with 0.`;

/** The files the compile step reads: JavaScript and TypeScript, never `.d.ts` */
const SOURCE_FILE = /(?<!\.d)\.[cm]?[jt]sx?$/;

export async function runDoctor(args: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      eval: { type: "string", short: "e" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    process.stdout.write(doctorHelp + "\n");
    return EXIT_OK;
  }
  const snippet = await readSnippet("doctor", positionals, values.eval);
  const { findings, fileCount, sources } = snippet
    ? await lintSnippetInput(snippet)
    : await lintPathInput(positionals);
  // A file with a syntax error is not compiled: yak-swc reports a broken template literal
  // as errors in the valid code around it, which would hide the real error
  const broken = new Set(findings.filter((f) => f.rule === "syntax").map((f) => f.file));
  const compilable = sources.filter((source) => !broken.has(source.filename));
  if (compilable.length > 0) {
    const compiler = await loadCompiler(process.cwd());
    if (compiler) {
      findings.push(...(await compileSources(compiler, compilable)));
    } else {
      process.stderr.write(stderrStyles().yellow("Skipped compiling: no @yak/react found\n"));
    }
  }

  const tty = Boolean(process.stdout.isTTY);
  process.stdout.write(formatFindings(findings, fileCount, tty, stdoutStyles()));
  return findings.some((finding) => finding.severity === "error") ? EXIT_CODE_PROBLEM : EXIT_OK;
}

/** What one doctor run checks: the lint findings, and the sources it compiles after */
type Checked = { findings: Finding[]; fileCount: number; sources: Source[] };

/** A file to compile, with its code when it is a snippet */
type Source = { filename: string; snippet?: Snippet };

async function lintSnippetInput(snippet: Snippet): Promise<Checked> {
  process.stderr.write(stderrStyles().gray(addedImportNote(snippet)));
  const findings = await lintSnippet(snippet);
  return { findings, fileCount: 1, sources: [{ filename: snippet.filename, snippet }] };
}

/**
 * Lints the named files and folders, or the current folder without them. The CLI lists
 * the files itself, because oxlint skips the files that .gitignore lists, and yak doctor
 * checks those too: an agent often works in a gitignored scratch folder.
 * Only named files and folders get compiled.
 */
async function lintPathInput(positionals: string[]): Promise<Checked> {
  const paths = positionals.map((path) => resolve(path));
  const missing = positionals.filter((_path, index) => !existsSync(paths[index]));
  if (missing.length > 0) throw new UsageError(`Can't find ${missing.join(", ")}`);
  const files = sourceFiles(paths.length > 0 ? paths : [process.cwd()]);
  const { findings, fileCount } = await lintPaths(files);
  const compiled = paths.length > 0 ? files : [];
  return { findings, fileCount, sources: compiled.map((filename) => ({ filename })) };
}

/**
 * The source files among `paths`, with the files below each folder. It skips
 * node_modules and folders that start with a dot, like .git and .next: they hold
 * installed or generated code.
 */
function sourceFiles(paths: string[]): string[] {
  return paths.flatMap((path) => {
    if (!statSync(path).isDirectory()) return SOURCE_FILE.test(path) ? [path] : [];
    return filesBelow(path);
  });
}

/**
 * The exclude callback gets each folder before glob enters it, so node_modules is never
 * read: it alone can hold more files than the project
 */
function filesBelow(folder: string): string[] {
  return globSync("**/*", { cwd: folder, exclude: (path) => SKIPPED_FOLDER.test(path) })
    .filter((file) => SOURCE_FILE.test(file))
    .map((file) => join(folder, file));
}

/** A path that ends in node_modules or in a name that starts with a dot */
const SKIPPED_FOLDER = /(?:^|[\\/])(?:node_modules|\.[^\\/]*)$/;

async function compileSources(compiler: Compiler, sources: Source[]): Promise<Finding[]> {
  const session = createSession(compiler);
  const findings: Finding[] = [];
  try {
    for (const { filename, snippet } of sources) {
      try {
        // Only the CSS view: it runs the cross-file resolver, and every compile error shows up there
        await compile(session, {
          code: snippet?.code ?? (await readFile(filename, "utf8")),
          filename,
          prefixLength: snippet?.prefixLength,
          options: defaultDisplayOptions,
          bundler: "vite",
          views: ["css"],
        });
      } catch (error) {
        if (!(error instanceof CompileError)) throw error;
        for (const diagnostic of error.diagnostics) {
          findings.push({ ...diagnostic, severity: "error", rule: "compile" });
        }
      }
    }
  } finally {
    await session.dispose();
  }
  return findings;
}

/**
 * The findings, sorted by file and position. A terminal gets them grouped by file:
 *
 * ```
 * src/Button.tsx
 *   12:5  error  Missing semicolon after "color: red"  @yak/enforce-semicolon
 *
 * ✖ 1 error, 0 warnings
 * ```
 *
 * Without a terminal each finding is one line that names its file, the same shape as
 * the compile errors of `yak debug`, so a reader can grep for a file:
 * `src/Button.tsx:12:5  error  Missing semicolon after "color: red"  @yak/enforce-semicolon`.
 */
function formatFindings(
  findings: Finding[],
  fileCount: number,
  tty: boolean,
  styles: Styles,
): string {
  // Line 0 means the error has no position, like a value from another file that doesn't exist
  const position = (finding: Finding) =>
    finding.line > 0 ? `${finding.line}:${finding.column}` : "";
  const sorted = sortFindings(findings);
  const errors = findings.filter((finding) => finding.severity === "error").length;
  const warnings = findings.length - errors;
  const checked = `in ${fileCount} file${fileCount === 1 ? "" : "s"}`;
  const summary = `${errors} error${errors === 1 ? "" : "s"}, ${warnings} warning${warnings === 1 ? "" : "s"} ${checked}`;
  if (!tty) {
    const lines = sorted.map(
      (finding) =>
        `${displayPath(finding.file)}${finding.line > 0 ? ":" + position(finding) : ""}  ${finding.severity}  ${finding.message}  ${finding.rule}\n`,
    );
    return lines.join("") + (findings.length === 0 ? `no problems ${checked}\n` : `${summary}\n`);
  }
  if (findings.length === 0) return `${styles.green("✔")} no problems ${checked}\n`;
  const sections = [...Map.groupBy(sorted, (finding) => finding.file)].map(
    ([file, fileFindings]) => {
      const positions = fileFindings.map(position);
      const positionWidth = Math.max(...positions.map((position) => position.length));
      const lines = fileFindings.map((finding, index) => {
        const color = finding.severity === "error" ? styles.red : styles.yellow;
        return `  ${styles.gray(positions[index].padEnd(positionWidth))}  ${color(finding.severity.padEnd(7))}  ${finding.message}  ${styles.gray(finding.rule)}`;
      });
      return `${styles.underline(styles.cyan(displayPath(file)))}\n${lines.join("\n")}\n`;
    },
  );
  const mark = errors > 0 ? styles.red("✖") : styles.yellow("⚠");
  return `${sections.join("\n")}\n${mark} ${summary}\n`;
}
