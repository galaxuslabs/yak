/**
 * Runs the rules of `@yak/eslint-plugin` through oxlint, for `yak doctor` and for the
 * short lint lines under the views of `yak debug`.
 *
 * The rules always run with the plugin's `recommended` config, whatever lint config the
 * project has, so every machine reports the same findings.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { snippetColumn, type Snippet } from "./input.ts";
import { UsageError } from "./errors.ts";

export type Finding = {
  file: string;
  line: number;
  column: number;
  severity: "error" | "warning";
  message: string;
  /** `@yak/css-nesting-operator`, `syntax` for a parse error, `compile` for a compile error */
  rule: string;
};

/** Sorts findings by file and position: oxlint lists all errors before the warnings */
export function sortFindings(findings: Finding[]): Finding[] {
  return findings.toSorted(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.column - b.column,
  );
}

const require = createRequire(import.meta.url);

/**
 * Lints `files`. They go to oxlint in batches: a project can have thousands of files,
 * and Windows limits a command line to about 32,000 characters.
 */
export async function lintPaths(
  files: string[],
): Promise<{ findings: Finding[]; fileCount: number }> {
  if (files.length === 0) return { findings: [], fileCount: 0 };
  return withTempFolder(async (folder) => {
    const findings: Finding[] = [];
    let fileCount = 0;
    for (let start = 0; start < files.length; start += BATCH_SIZE) {
      const batch = await runOxlint(folder, files.slice(start, start + BATCH_SIZE));
      findings.push(...batch.findings);
      fileCount += batch.fileCount;
    }
    return { findings, fileCount };
  });
}

/** 200 paths of about 100 characters each stay well below the Windows limit */
const BATCH_SIZE = 200;

/**
 * Lints a snippet. oxlint only reads files, so the snippet goes into a temporary file,
 * and the findings point back at the snippet: `repl.tsx:1:5`, without the added import.
 */
export function lintSnippet(snippet: Snippet): Promise<Finding[]> {
  return withTempFolder(async (folder) => {
    const copy = join(folder, basename(snippet.filename));
    writeFileSync(copy, snippet.code);
    const { findings } = await runOxlint(folder, [copy]);
    return findings.map((finding) => ({
      ...finding,
      file: snippet.filename,
      column: snippetColumn(finding.line, finding.column, snippet.prefixLength),
    }));
  });
}

async function withTempFolder<T>(run: (folder: string) => Promise<T>): Promise<T> {
  const folder = mkdtempSync(join(tmpdir(), "yak-lint-"));
  try {
    return await run(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/**
 * Runs oxlint with only the yak rules. The config goes into `folder` and
 * `--disable-nested-config` keeps the project's own oxlint configs out.
 */
async function runOxlint(
  folder: string,
  targets: string[],
): Promise<{ findings: Finding[]; fileCount: number }> {
  const plugin = (await import("@yak/eslint-plugin")).default;
  const config = {
    jsPlugins: [require.resolve("@yak/eslint-plugin")],
    plugins: [],
    categories: { correctness: "off" },
    rules: plugin.configs.recommended.rules,
  };
  const configPath = join(folder, "oxlintrc.json");
  writeFileSync(configPath, JSON.stringify(config));
  const oxlintBin = join(dirname(require.resolve("oxlint/package.json")), "bin/oxlint");
  const args = ["--config", configPath, "--disable-nested-config", "--format", "json"];
  const { stdout, stderr } = await run(process.execPath, [oxlintBin, ...args, ...targets]);
  return readOxlintOutput(stdout, stderr);
}

/** Runs a program and collects its output. oxlint exits with 1 when it finds an error. */
function run(command: string, args: string[]): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolveRun, reject) => {
    const child = spawn(command, args);
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => (stdout += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", () => resolveRun({ stdout, stderr }));
  });
}

/**
 * oxlint prints JSON, sometimes after a line of text like "No files found to lint".
 * A diagnostic without a rule `code` is a syntax error that oxlint found while parsing.
 */
function readOxlintOutput(
  stdout: string,
  stderr: string,
): { findings: Finding[]; fileCount: number } {
  let output: { diagnostics: OxlintDiagnostic[]; number_of_files: number };
  try {
    output = JSON.parse(stdout.slice(stdout.indexOf("{")));
  } catch {
    throw new UsageError(`oxlint failed:\n${stderr || stdout}`);
  }
  const findings = output.diagnostics.map((diagnostic): Finding => {
    const span = diagnostic.labels?.[0]?.span;
    return {
      file: resolve(diagnostic.filename),
      line: span?.line ?? 0,
      column: span?.column ?? 0,
      severity: diagnostic.severity === "error" ? "error" : "warning",
      message: diagnostic.message.replace(/\s*\n\s*/g, " "),
      /** oxlint names a rule "@yak(css-nesting-operator)", the config "@yak/css-nesting-operator" */
      rule: diagnostic.code?.replace(/^(.*)\((.*)\)$/, "$1/$2") ?? "syntax",
    };
  });
  return { findings, fileCount: output.number_of_files };
}

type OxlintDiagnostic = {
  message: string;
  code?: string;
  severity: string;
  filename: string;
  labels?: { span: { line: number; column: number } }[];
};
