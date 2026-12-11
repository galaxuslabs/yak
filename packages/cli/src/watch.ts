/**
 * `yak debug <file> --watch`: keeps the views of one file on screen and recompiles on
 * every save. Keys toggle the options:
 *
 * ```
 * watching Button.tsx  [m] minify  [f] fold  [d] dce  [o] comments  [c] copy  [q] quit
 * ```
 *
 * It watches the folder, not the file: many editors save by writing a new file and
 * renaming it over the old one, which ends a watch on the file itself.
 */
import { readFileSync, watch } from "node:fs";
import { basename, dirname } from "node:path";
import { createSession } from "./compile.ts";
import type { Compiler } from "./compiler.ts";
import { EXIT_OK, UsageError } from "./errors.ts";
import { OPTIONS, type Display } from "./flags.ts";
import { compileForTerminal, copyToClipboard, lintForDebug, stdoutStyles } from "./output.ts";
import { enterRawMode } from "./terminal.ts";

const CTRL_C = "\x03";

export async function watchFile(
  compiler: Compiler,
  filename: string,
  display: Display,
): Promise<number> {
  if (!process.stdout.isTTY || !process.stdin.isTTY) {
    throw new UsageError("--watch needs a terminal. Without one, run yak debug without --watch");
  }
  const session = createSession(compiler);
  const styles = stdoutStyles();
  const options = { ...display.options };
  let lastPlain = "";
  let status = "";

  const draw = async () => {
    // A .yak.ts file the source imports may have changed too
    await session.invalidate();
    let body: string;
    try {
      const code = readFileSync(filename, "utf8");
      const lint = lintForDebug({ kind: "file", filename }, { styles, tty: true });
      const request = { ...display, options: { ...options }, code, filename };
      const result = await compileForTerminal(session, request, lint);
      body = result.text;
      lastPlain = result.plain;
    } catch (error) {
      body = styles.red(error instanceof Error ? error.message : String(error)) + "\n";
    }
    const toggles = OPTIONS.map(({ option, name, key }) =>
      options[option] ? `${styles.bold(`[${key}]`)} ${name}` : styles.dim(`[${key}] ${name}`),
    );
    const keys = [`watching ${basename(filename)}`, ...toggles, "[c] copy", "[q] quit"].join("  ");
    process.stdout.write(`\x1b[2J\x1b[H${body}\n${styles.gray(keys)}${status}\n`);
    status = "";
  };

  // Renders run one after another, so a slow compile never paints over a newer one
  let queue = Promise.resolve();
  const render = () => {
    queue = queue.then(draw);
  };

  render();
  let timer: NodeJS.Timeout | undefined;
  const watcher = watch(dirname(filename), (_event, changed) => {
    if (changed !== basename(filename)) return;
    clearTimeout(timer);
    timer = setTimeout(render, 50);
  });

  const restoreTerminal = enterRawMode();
  return new Promise((resolveExit) => {
    const quit = () => {
      clearTimeout(timer);
      watcher.close();
      restoreTerminal();
      void queue.then(() => session.dispose()).then(() => resolveExit(EXIT_OK));
    };
    watcher.on("error", (error) => {
      quit();
      process.stderr.write(styles.red(`Stopped watching: ${error.message}\n`));
    });
    process.stdin.on("data", (key: string) => {
      if (key === "q" || key === CTRL_C) return quit();
      if (key === "c") {
        copyToClipboard(lastPlain);
        status = "  copied";
        return render();
      }
      const toggle = OPTIONS.find((entry) => entry.key === key);
      if (toggle) {
        options[toggle.option] = !options[toggle.option];
        render();
      }
    });
  });
}
