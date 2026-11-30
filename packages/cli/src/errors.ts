/**
 * The exit codes of every command and the errors that lead to them:
 * - 0: success, warnings alone included
 * - 1: the code has a problem, like a lint error or a compile error (`CompileError`)
 * - 2: the call or the setup has a problem, like a bad flag, a missing file or no
 *   `@yak/react` (`UsageError`). bin.ts also exits with 2 when the CLI itself fails, and
 *   `yak debug` when yak writes code that doesn't parse, so an agent never mistakes
 *   a bug in yak for a problem in the code.
 */
export const EXIT_OK = 0;
export const EXIT_CODE_PROBLEM = 1;
export const EXIT_USAGE = 2;

/** Where the messages send people with a bug in yak or in the CLI */
export const ISSUES_URL = "https://github.com/galaxuslabs/yak/issues";

/** An error in the call or the setup. bin.ts prints its message and exits with 2. */
export class UsageError extends Error {}

/** One problem in the code. Line and column start at 1, 0 means the position is unknown */
export type Diagnostic = { file: string; line: number; column: number; message: string };

/** Problems in the code that the compiler or the cross-file resolver reported */
export class CompileError extends Error {
  constructor(readonly diagnostics: Diagnostic[]) {
    super(diagnostics.map((diagnostic) => diagnostic.message).join("\n"));
  }
}
