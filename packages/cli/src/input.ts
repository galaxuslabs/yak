/**
 * Reads the snippet that `yak debug` and `yak doctor` take instead of files:
 *
 * ```
 * yak doctor -e 'const A = styled.div`color: red;`'
 * yak doctor - < snippet.tsx
 * ```
 *
 * A snippet compiles as `repl.tsx` in the current folder, so its relative imports work,
 * and gets the yak import it leaves out, see `autoImport.ts`
 */
import { resolve } from "node:path";
import { addMissingImports } from "./autoImport.ts";
import { UsageError } from "./errors.ts";

export type Snippet = {
  /** Always `repl.tsx` in the current folder */
  filename: string;
  /** The code with the added import */
  code: string;
  /** The names of the added import, empty when the snippet imports them itself */
  added: string[];
  /** The characters the added import put in front of the first line */
  prefixLength: number;
  /** How the code arrived, for the hint that names the same command with yak doctor */
  from: "eval" | "stdin";
};

/**
 * The snippet of `-e '<code>'` or of `-` on stdin, or undefined when `positionals`
 * name files. `command` names the command in error messages.
 */
export async function readSnippet(
  command: string,
  positionals: string[],
  evalCode: string | undefined,
): Promise<Snippet | undefined> {
  const fromStdin = positionals.includes("-");
  if (evalCode === undefined && !fromStdin) return undefined;
  if (positionals.length > (evalCode === undefined ? 1 : 0)) {
    throw new UsageError("Pass either files or a snippet with -e or -, not both");
  }
  const code = evalCode ?? (await readStdin(command));
  if (code.trim() === "") throw new UsageError("The snippet is empty");
  return {
    filename: resolve("repl.tsx"),
    ...addMissingImports(code),
    from: evalCode === undefined ? "stdin" : "eval",
  };
}

/** The note about the added import, or an empty string when nothing was added */
export function addedImportNote(snippet: Snippet): string {
  if (snippet.added.length === 0) return "";
  return `added import { ${snippet.added.join(", ")} } from "@yak/react"\n`;
}

/** Moves a column on the first line back by the characters of the added import */
export function snippetColumn(line: number, column: number, prefixLength: number): number {
  return line === 1 && column > prefixLength ? column - prefixLength : column;
}

async function readStdin(command: string): Promise<string> {
  if (process.stdin.isTTY) {
    throw new UsageError(`yak ${command} - reads stdin, but stdin is a terminal`);
  }
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
}
