/**
 * Finds the yak compiler that a project builds with, so `yak debug` compiles with the
 * same versions as the project's build.
 *
 * The yak SWC plugin is a wasm file that only loads in an `@swc/core` built for the same
 * `swc_core` version. `@yak/react` depends on a matching `@swc/core` and `@yak/swc`, so
 * the CLI takes all three from wherever it finds `@yak/react`, and the cross-file
 * resolver and the `.yak.ts` evaluator from `@yak/react` itself. The CLI bundles none
 * of them.
 *
 * Words used in this file:
 * - local: installed in the user's project, found from the current directory
 * - npx tree: the temporary install of `npx -p @yak/cli -p @yak/react yak ...`, which puts
 *   `@yak/react` next to the CLI
 */
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type * as SwcCore from "@swc/core";
import type * as CrossFileResolver from "@yak/react/cross-file-resolver";
import type * as IsolatedSourceEval from "@yak/react/isolated-source-eval";
import cliPackage from "../package.json" with { type: "json" };
import { UsageError } from "./errors.ts";
import { stderrStyles } from "./output.ts";

export const cliVersion: string = cliPackage.version;

type Source = "local" | "npx";

/** How the messages name a source: the project's node_modules, or the folder npx installed into */
const SOURCE_LABELS: Record<Source, string> = { local: "from this project", npx: "from npx" };
type Versions = { react: string; swc: string; swcCore: string };

export type Compiler = {
  source: Source;
  versions: Versions;
  transform: typeof SwcCore.transform;
  /** Path of the yak SWC plugin wasm file */
  yakSwcPath: string;
  /** The folder yak-swc hashes file paths from, see `basePathFor` */
  basePath: string;
  crossFile: typeof CrossFileResolver;
  createEvaluator: typeof IsolatedSourceEval.createEvaluator;
};

/** Where `@yak/react` is installed, before anything is loaded */
type Install =
  | {
      found: "complete";
      source: Source;
      require: NodeJS.Require;
      versions: Versions;
      swcCorePath: string;
      yakSwcPath: string;
      reactRoot: string;
    }
  /** `@yak/react` is there, but the package manager left out `@swc/core` or `@yak/swc` */
  | { found: "incomplete"; missing: string }
  | { found: "none" };

/**
 * Looks for `@yak/react` in the project, then next to the CLI.
 *
 * The second place only counts when the CLI itself is installed as a package, which
 * `npx` always does. Inside this repository the CLI would otherwise find its own dev
 * dependency and never report a missing `@yak/react`.
 */
function findInstall(cwd: string): Install {
  const local = installFrom(cwd, "local");
  if (local.found !== "none") return local;
  const cliDirectory = dirname(fileURLToPath(import.meta.url));
  if (!cliDirectory.includes(`${sep}node_modules${sep}`)) return local;
  return installFrom(cliDirectory, "npx");
}

function installFrom(directory: string, source: Source): Install {
  const reactRoot = packageRoot(createRequire(join(directory, "noop.js")), "@yak/react");
  if (!reactRoot) return { found: "none" };
  // The package manager puts the copies that match @yak/react where @yak/react resolves them
  const fromReact = createRequire(join(reactRoot, "package.json"));
  const swcCoreRoot = packageRoot(fromReact, "@swc/core");
  const yakSwcRoot = packageRoot(fromReact, "@yak/swc");
  if (!swcCoreRoot) return { found: "incomplete", missing: "@swc/core" };
  if (!yakSwcRoot) return { found: "incomplete", missing: "@yak/swc" };
  const yakSwc = readPackage(yakSwcRoot);
  return {
    found: "complete",
    source,
    require: fromReact,
    versions: {
      react: readPackage(reactRoot).version,
      swc: yakSwc.version,
      swcCore: readPackage(swcCoreRoot).version,
    },
    swcCorePath: fromReact.resolve("@swc/core"),
    yakSwcPath: join(yakSwcRoot, yakSwc.main),
    reactRoot,
  };
}

/**
 * The folder of an installed package: the first folder above its entry file whose
 * package.json carries the package name. `@yak/react` exports no `./package.json`,
 * so it can't be resolved directly.
 */
function packageRoot(require: NodeJS.Require, name: string): string | null {
  let entry: string;
  try {
    entry = require.resolve(name);
  } catch {
    return null;
  }
  for (let directory = dirname(entry); directory !== dirname(directory);) {
    if (existsSync(join(directory, "package.json")) && readPackage(directory).name === name) {
      return directory;
    }
    directory = dirname(directory);
  }
  return null;
}

function readPackage(directory: string): { name: string; version: string; main: string } {
  return JSON.parse(readFileSync(join(directory, "package.json"), "utf8"));
}

/** The versions the CLI would compile with and where it found them, for the help and `--version` */
export function describeInstall(cwd: string): string {
  const install = findInstall(cwd);
  if (install.found === "none") return "no @yak/react found";
  if (install.found === "incomplete") return `@yak/react found, but not ${install.missing}`;
  const { react, swc, swcCore } = install.versions;
  return `@yak/react ${react}, @yak/swc ${swc}, @swc/core ${swcCore} ${SOURCE_LABELS[install.source]}`;
}

/** The install as one line for the help in a terminal, and whether it can compile */
export function checkInstall(cwd: string): { ok: boolean; text: string } {
  const install = findInstall(cwd);
  if (install.found === "none")
    return { ok: false, text: "no @yak/react found: npm i -D @yak/react" };
  if (install.found === "incomplete") {
    return {
      ok: false,
      text: `@yak/react found, but not ${install.missing}: reinstall the dependencies`,
    };
  }
  const { react, swc } = install.versions;
  return {
    ok: true,
    text: `@yak/react ${react} + @yak/swc ${swc} ${SOURCE_LABELS[install.source]}`,
  };
}

/** Loads the compiler, or returns null when neither the project nor the npx tree has `@yak/react` */
export async function loadCompiler(cwd: string): Promise<Compiler | null> {
  const install = findInstall(cwd);
  if (install.found === "none") return null;
  if (install.found === "incomplete") {
    throw new UsageError(
      `@yak/react is installed, but ${install.missing} is missing. Reinstall the dependencies of the project`,
    );
  }
  const importFile = (path: string) => import(pathToFileURL(path).href);
  // @swc/core is CommonJS, so its exports may only be on `default`
  const swcCore = await importFile(install.swcCorePath);
  const [crossFile, isolatedSourceEval] = await Promise.all([
    importFile(install.require.resolve("@yak/react/cross-file-resolver")),
    importFile(install.require.resolve("@yak/react/isolated-source-eval")),
  ]);
  return {
    source: install.source,
    versions: install.versions,
    transform: swcCore.transform ?? swcCore.default.transform,
    yakSwcPath: install.yakSwcPath,
    basePath: basePathFor(cwd, install.reactRoot),
    crossFile,
    createEvaluator: isolatedSourceEval.createEvaluator,
  };
}

/**
 * The folder yak-swc hashes file paths from. The hash ends up in every class name, so the
 * CLI uses the folder the project's build uses, and its class names match the build:
 * `Button_Button_tGDcu1` in both.
 *
 * - Next.js: `withYak` passes its own folder, `<@yak/react>/dist/withYak`. A project with
 *   `next` installed almost always builds with it.
 * - Vite and Rsbuild: the project root, which is the folder the dev server starts in.
 *   The CLI matches them when it runs in that folder too.
 */
function basePathFor(cwd: string, reactRoot: string): string {
  return hasPackage(cwd, "next") ? join(reactRoot, "dist", "withYak") : cwd;
}

/**
 * Whether a `node_modules` folder in `cwd` or above it holds `name`. It skips `NODE_PATH`,
 * which `require.resolve` reads: the bin script of pnpm sets it to the packages of the
 * whole workspace, so a Vite app next to a Next.js app would find `next` there.
 */
function hasPackage(cwd: string, name: string): boolean {
  for (let folder = cwd; ; folder = dirname(folder)) {
    if (existsSync(join(folder, "node_modules", name, "package.json"))) return true;
    if (dirname(folder) === folder) return false;
  }
}

/**
 * Loads the compiler for `command` and names it on stderr:
 * `yak debug using @yak/react 10.2.0 + @yak/swc 10.2.0 from this project`.
 * Without `@yak/react` it throws the message that says how to get it.
 */
export async function requireCompiler(command: string): Promise<Compiler> {
  const compiler = await loadCompiler(process.cwd());
  if (!compiler) {
    throw new UsageError(
      [
        `yak ${command} needs @yak/react to compile.`,
        `  In a project:       npm i -D @yak/react`,
        `  Without a project:  npx -p @yak/cli -p @yak/react yak ${command} ...`,
      ].join("\n"),
    );
  }
  const { react, swc } = compiler.versions;
  const styles = stderrStyles();
  process.stderr.write(
    `${styles.yellow(`yak ${command}`)} using @yak/react ${react} + @yak/swc ${swc} ${SOURCE_LABELS[compiler.source]}\n`,
  );
  return compiler;
}
