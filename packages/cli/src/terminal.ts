/**
 * Puts the terminal into the mode that `yak repl` and `yak debug --watch` need, and puts
 * it back on every way out: a normal quit, an exception, Ctrl+C or a closed terminal.
 * A terminal left in raw mode or with bracketed paste on is unusable until `reset`.
 *
 * Words used in this file:
 * - raw mode: every key reaches the CLI at once, instead of a line after Enter
 * - bracketed paste: the terminal wraps a paste in markers, so its newlines stay text
 */
const BRACKETED_PASTE_ON = "\x1b[?2004h";
const BRACKETED_PASTE_OFF = "\x1b[?2004l";

/** Starts raw mode and returns the function that ends it. Calling it twice does nothing. */
export function enterRawMode(options: { bracketedPaste?: boolean } = {}): () => void {
  const { stdin, stdout } = process;
  stdin.setRawMode(true);
  stdin.setEncoding("utf8");
  stdin.resume();
  if (options.bracketedPaste) stdout.write(BRACKETED_PASTE_ON);

  let restored = false;
  const restore = () => {
    if (restored) return;
    restored = true;
    if (options.bracketedPaste) stdout.write(BRACKETED_PASTE_OFF);
    if (stdin.isTTY) stdin.setRawMode(false);
    stdin.pause();
    process.off("exit", restore);
    process.off("SIGTERM", exitAfterRestore);
    process.off("SIGHUP", exitAfterRestore);
  };
  const exitAfterRestore = () => {
    restore();
    process.exit(130);
  };
  process.on("exit", restore);
  process.on("SIGTERM", exitAfterRestore);
  process.on("SIGHUP", exitAfterRestore);
  return restore;
}

/** Leaves raw mode while `run` uses the terminal, like an editor does, and enters it again */
export function outsideRawMode<T>(run: () => T): T {
  process.stdin.setRawMode(false);
  try {
    return run();
  } finally {
    process.stdin.setRawMode(true);
  }
}
