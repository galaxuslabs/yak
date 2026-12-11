/**
 * The small multi-line editor of `yak repl`. node:readline edits one line at a time,
 * and a repl entry like a styled component spans several:
 *
 * ```
 * yak> const Box = styled.div`
 * ...>   color: red;
 * ...> `;
 * ```
 *
 * The cursor moves within the last line. Backspace at the start of a line joins it
 * with the line above.
 *
 * Words used in this file:
 * - key: one keypress as the terminal sends it, like "a", "\r" or "\x1b[D" (left arrow)
 * - chunk: what one read from stdin returns, which can hold several keys or a whole paste
 */
const PASTE_START = "\x1b[200~";
const PASTE_END = "\x1b[201~";

/**
 * One key at the start of a chunk: an escape sequence like "\x1b[D", Alt+Enter
 * ("\x1b\r"), a single control character, or a run of typed text
 */
const KEY =
  /^(?:\x1b\[[\d;]*[~A-Za-z]|\x1bO[A-Za-z]|\x1b[\r\n]?|[\x00-\x1f\x7f]|[^\x00-\x1f\x7f\x1b]+)/;

export type Input = { kind: "key"; key: string } | { kind: "paste"; text: string };

/**
 * Splits chunks into keys and pastes. The terminal sends ".exit\r" as one chunk when
 * a command and Enter arrive together, and a paste can span several chunks, so the
 * reader keeps the paste state from one chunk to the next.
 */
export function createInputReader() {
  let paste: string | null = null;
  return (chunk: string): Input[] => {
    const inputs: Input[] = [];
    let rest = chunk;
    while (rest !== "") {
      if (paste !== null) {
        const end = rest.indexOf(PASTE_END);
        paste += end === -1 ? rest : rest.slice(0, end);
        if (end === -1) break;
        inputs.push({ kind: "paste", text: paste });
        paste = null;
        rest = rest.slice(end + PASTE_END.length);
        continue;
      }
      const key = rest.match(KEY)![0];
      rest = rest.slice(key.length);
      if (key === PASTE_START) paste = "";
      else inputs.push({ kind: "key", key });
    }
    return inputs;
  };
}

export class LineEditor {
  /** The lines of the entry, the cursor is always on the last one */
  private lines = [""];
  /** The position of the cursor in the last line */
  private column = 0;

  /** `write` prints to the terminal, `prompts` go in front of the first and the next lines */
  constructor(
    private readonly write: (text: string) => void,
    private readonly prompts: { first: string; next: string },
  ) {}

  /** The entry as typed, lines joined with newlines */
  get text(): string {
    return this.lines.join("\n");
  }

  /** The number of lines, 1 while the entry is a single line */
  get lineCount(): number {
    return this.lines.length;
  }

  /** Starts an empty entry on the current line */
  reset() {
    this.lines = [""];
    this.column = 0;
    this.redraw();
  }

  /** Inserts text at the cursor. Newlines in it, like in a paste, start new lines. */
  insert(text: string) {
    const [first, ...rest] = text.replace(/\r\n?/g, "\n").split("\n");
    const current = this.current;
    const after = current.slice(this.column);
    this.current = current.slice(0, this.column) + first;
    this.column = this.current.length;
    for (const line of rest) {
      this.redraw();
      this.write("\n");
      this.lines.push(line);
      this.column = line.length;
    }
    this.current += after;
    this.redraw();
  }

  /** Starts a new line, at the cursor */
  newLine() {
    this.insert("\n");
  }

  /** Removes the character before the cursor, or joins the line with the line above */
  backspace() {
    if (this.column > 0) {
      this.current = this.current.slice(0, this.column - 1) + this.current.slice(this.column);
      this.column--;
    } else if (this.lines.length > 1) {
      // Clear this line, move up and draw the line above with this one joined to it
      const removed = this.lines.pop()!;
      this.column = this.current.length;
      this.current += removed;
      this.write("\r\x1b[2K\x1b[1A");
    }
    this.redraw();
  }

  /** Ctrl+U: removes everything before the cursor on the current line */
  deleteToStart() {
    this.current = this.current.slice(this.column);
    this.column = 0;
    this.redraw();
  }

  /** Moves the cursor one character left */
  left() {
    this.column = Math.max(0, this.column - 1);
    this.redraw();
  }

  /** Moves the cursor one character right */
  right() {
    this.column = Math.min(this.current.length, this.column + 1);
    this.redraw();
  }

  /** Moves the cursor to the start of the line */
  home() {
    this.column = 0;
    this.redraw();
  }

  /** Moves the cursor to the end of the line */
  end() {
    this.column = this.current.length;
    this.redraw();
  }

  /** Rewrites the line the cursor is on and puts the cursor back in place */
  redraw() {
    const prompt = this.lines.length === 1 ? this.prompts.first : this.prompts.next;
    this.write(`\r\x1b[2K${prompt}${this.current}`);
    const back = this.current.length - this.column;
    if (back > 0) this.write(`\x1b[${back}D`);
  }

  /** The last line, the one the cursor is on */
  private get current(): string {
    return this.lines[this.lines.length - 1];
  }

  /** Replaces the last line */
  private set current(line: string) {
    this.lines[this.lines.length - 1] = line;
  }
}
