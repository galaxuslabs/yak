/**
 * Builds a yak.style playground link for a file, for `yak debug --share`:
 *
 * ```
 * yak debug src/Button.tsx --share
 *   https://yak.style/playground?q=1eJy...&output=jsx&minify=1&comments=0&fold=1&dce=1
 * ```
 *
 * The link names every option, also one that equals the playground's default, so it
 * shows the same when the playground's defaults change.
 *
 * The playground shows up to 4 files as tabs: `index` and 3 more. The link takes the
 * file as `index` and the project files it imports as the other tabs, and points those
 * imports at the tab names:
 *
 * ```ts
 * import { colors } from "../theme";   // in src/components/Button.tsx
 * import { colors } from "./theme";    // in the link
 * ```
 *
 * The link format is the one of docs/src/lib/playground/compress.ts: the dictionary id
 * `1`, then the raw deflate of `name\0content\0name\0content` in base64url without
 * padding. Deflate gets the playground's preset dictionary, see shareDictionary.ts.
 */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, sep } from "node:path";
import { deflateRawSync } from "node:zlib";
import { optionParams, type DisplayOptions } from "./display.ts";
import { UsageError } from "./errors.ts";
import type { View } from "./flags.ts";
import { displayPath, stderrStyles } from "./output.ts";
import { resolveModule } from "./resolveModule.ts";
import { dictionary } from "./shareDictionary.ts";

/**
 * An export the preview renders: the default export or one named App, like
 * `export default function Demo()`, `export const App = ...` or `export { Demo as App }`
 */
const RENDERABLE =
  /\bexport\s+default\b|\bexport\s*\{[^}]*\b(?:default|App)\b[^}]*\}|\bexport\s+(?:const|let|var|function|class)\s+App\b/;

const PLAYGROUND_URL = "https://yak.style/playground";
/** The playground keeps `index` and 3 more files of a link, see MAX_EXTRA_FILES in docs/src/components/playground/playground.tsx */
const MAX_FILES = 4;
const DICTIONARY_ID = "1";

/**
 * Packages the playground loads itself, so a link may import them. The lists are the
 * `packages` of docs/src/lib/playground/runtimes/react.tsx and solid.ts
 */
const PLAYGROUND_PACKAGES =
  /^(?:@yak\/react|react|react-dom|@yak\/solid|solid-js|@solidjs\/web)(?:\/|$)/;

/** `import x from "a"`, `export * from "a"`, `import "a"` and `import("a")` */
const IMPORT = /(\bfrom\s*|\bimport\s*\(?\s*)(["'])([^"']+)\2/g;

/** Throws a `UsageError` when the playground can't show every file the link needs */
export function createShareLink(
  entry: { filename: string; code: string },
  options: DisplayOptions,
  view: View,
): { url: string; warnings: string[]; files: SharedFile[] } {
  const { files, warnings } = collectFiles(entry);
  if (files.length > MAX_FILES) {
    throw new UsageError(
      `The playground shows at most ${MAX_FILES} files, this link needs ${files.length}:\n` +
        files.map((file) => `  ${file.path}`).join("\n"),
    );
  }
  const record = Object.fromEntries(files.map((file) => [file.name, file.content]));
  const params = new URLSearchParams({ q: compress(record), output: view });
  for (const option of Object.keys(optionParams) as (keyof DisplayOptions)[]) {
    params.set(optionParams[option], options[option] ? "1" : "0");
  }
  return { url: `${PLAYGROUND_URL}?${params}`, warnings, files };
}

function compress(record: Record<string, string>): string {
  const payload = Object.entries(record).flat().join("\0");
  const deflated = deflateRawSync(Buffer.from(payload), {
    level: 9,
    dictionary: Buffer.from(dictionary),
  });
  return DICTIONARY_ID + deflated.toString("base64url");
}

type SharedFile = { path: string; name: string; content: string };

/** The entry and every project file it reaches through its imports, entry first */
function collectFiles(entry: { filename: string; code: string }) {
  const warnings: string[] = [];
  const files: SharedFile[] = [];
  const byPath = new Map<string, SharedFile>();
  const queue = [{ path: entry.filename, content: entry.code }];

  while (queue.length > 0) {
    const { path, content } = queue.shift()!;
    if (byPath.has(path)) continue;
    const name = files.length === 0 ? "index" : uniqueName(tabName(path), files);
    const file = { path, name, content };
    files.push(file);
    byPath.set(path, file);
    for (const [, , , specifier] of content.matchAll(IMPORT)) {
      const target = classifyImport(specifier, path);
      if (target.warning) warnings.push(target.warning);
      if (target.file && !byPath.has(target.file)) {
        queue.push({ path: target.file, content: readFileSync(target.file, "utf8") });
      }
    }
  }

  for (const file of files) {
    file.content = file.content.replace(IMPORT, (match, keyword, quote, specifier) => {
      const resolved = resolveModule(specifier, file.path);
      const target = resolved && byPath.get(resolved);
      return target ? `${keyword}${quote}./${target.name}${quote}` : match;
    });
  }
  return { files, warnings };
}

/**
 * What the link does with one import: a project file becomes a tab, a package the
 * playground loads stays, anything else stays with a warning that the link won't
 * compile as it does locally
 */
function classifyImport(specifier: string, importer: string): { file?: string; warning?: string } {
  if (PLAYGROUND_PACKAGES.test(specifier)) return {};
  const resolved = resolveModule(specifier, importer);
  const isProjectFile = resolved && !resolved.includes(`${sep}node_modules${sep}`);
  if (isProjectFile && /\.[cm]?[jt]sx?$/.test(resolved)) return { file: resolved };
  return { warning: `The playground can't load "${specifier}", imported in ${importer}` };
}

/** src/theme.ts becomes theme and src/tokens.yak.ts becomes tokens.yak, as the playground names tabs */
function tabName(path: string): string {
  return basename(path).replace(/\.[cm]?[jt]sx?$/, "");
}

/** The tab name, with a number when another file already has it: theme, theme2 */
function uniqueName(name: string, files: SharedFile[]): string {
  const taken = new Set(files.map((file) => file.name));
  if (!taken.has(name)) return name;
  for (let index = 2; ; index++) {
    if (!taken.has(`${name}${index}`)) return `${name}${index}`;
  }
}

/**
 * Prints the link on stdout and its warnings on stderr. Used by `--share` and the repl's
 * `.share`. Code that doesn't compile has no preview, so `compiles` decides about that line.
 */
export function printShareLink(
  input: { filename: string; code: string },
  options: DisplayOptions,
  view: View,
  compiles: boolean,
): void {
  const { url, warnings, files } = createShareLink(input, options, view);
  const styles = stderrStyles();
  for (const warning of warnings) process.stderr.write(styles.yellow(`warning: ${warning}\n`));
  process.stdout.write(url + "\n");
  // The imported files become tabs, and the link alone doesn't show which:
  // tabs: index (src/App.tsx), Button (src/Button.tsx)
  if (files.length > 1) {
    const tabs = files.map((file) => `${file.name} (${displayPath(file.path)})`);
    process.stderr.write(styles.gray(`tabs: ${tabs.join(", ")}\n`));
  }
  if (compiles && !RENDERABLE.test(input.code)) {
    process.stderr.write(
      styles.yellow("note: no default export or export named App, so the preview stays empty\n"),
    );
  } else if (compiles) {
    process.stderr.write(
      styles.gray("the playground shows the compiled code and a live preview\n"),
    );
  }
  if (process.stdout.isTTY) openInBrowser(url);
}

/**
 * Opens the link in the default browser when a person runs the command. Agents and
 * pipes only get the printed link. A failure stays silent, because the link is printed.
 */
function openInBrowser(url: string) {
  const [command, args] =
    process.platform === "darwin"
      ? ["open", [url]]
      : process.platform === "win32"
        ? ["cmd", ["/c", "start", "", url]]
        : ["xdg-open", [url]];
  const child = spawn(command, args, { detached: true, stdio: "ignore" });
  child.on("error", () => {});
  child.unref();
}
