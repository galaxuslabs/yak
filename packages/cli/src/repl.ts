/**
 * `yak repl`: an interactive session that compiles what you type.
 *
 * ```
 * yak> const Box = styled.div`
 * ...>   color: red;
 * ...> `;                      Alt+Enter compiles and prints the JSX and CSS views
 * yak> export const App = () => <Box />;   uses Box from the entry before
 * ```
 *
 * The session compiles as one file named `repl.tsx` in the current folder. The CLI never
 * writes it: the name only lets relative imports resolve. Each entry is added to it, so
 * later entries can use what earlier ones defined. An entry that fails to compile is
 * left out, so one mistake doesn't break every entry after it.
 *
 * Keys: Enter adds a line and Alt+Enter compiles. Terminals don't pass Cmd+Enter to a
 * program, and most can't tell Shift+Enter or Ctrl+Enter from Enter, so the main key
 * has to be Alt+Enter, which terminals send as Esc followed by Enter.
 *
 * Terminals that report Ctrl+Enter or Shift+Enter as their own sequence, like kitty,
 * Ghostty, WezTerm and xterm with modifyOtherKeys, compile with those too. A line that
 * starts with "." is a command and runs on Enter.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { addMissingImports } from "./autoImport.ts";
import { createSession, type Session } from "./compile.ts";
import { requireCompiler } from "./compiler.ts";
import { EXIT_OK, UsageError } from "./errors.ts";
import { displayFlags, OPTIONS, readDisplayFlags, type Display, type View } from "./flags.ts";
import { createInputReader, LineEditor } from "./lineEditor.ts";
import { compileForTerminal, copyToClipboard, stdoutStyles, type Styles } from "./output.ts";
import { printShareLink } from "./share.ts";
import { enterRawMode, outsideRawMode } from "./terminal.ts";

const COMMANDS: Record<string, string> = {
  ".clear": "empty the file",
  ".undo": "remove the last entry",
  ".show": "print the source of the file",
  ".editor": "edit the file in $EDITOR",
  ".copy": "copy the output to the clipboard",
  ".share": "open the code in the yak.style playground",
  ".minify .fold .dce .comments": "toggle an option",
  ".jsx .js .css": "toggle a view",
  ".help": "show this help",
  ".exit": "quit",
};

function commandList(): string {
  return Object.entries(COMMANDS)
    .map(([command, description]) => `  ${command.padEnd(30)} ${description}`)
    .join("\n");
}

export const replHelp = `Usage: yak repl [options]

Starts an interactive session that compiles what you type. Each time you compile, the
code you typed, called an entry, is added to one file named repl.tsx in the current
folder, so later entries can use earlier ones. The CLI never writes that file.

Keys:
  Enter          new line, or run the line when it is a command like .clear
  Alt+Enter      compile, Ctrl+Enter or Shift+Enter too in terminals that report them
  Ctrl+C         clear the entry, or quit when it is empty
  Ctrl+D         quit when the entry is empty

Commands:
${commandList()}

Takes the view and option flags of yak debug, like --no-minify or --css.
For a one-off snippet without a terminal, pipe it to yak debug -`;

const PROMPTS = { first: "yak> ", next: "...> " };

const CTRL_C = "\x03";
const CTRL_D = "\x04";

/** Alt+Enter, and Ctrl+Enter or Shift+Enter in terminals that report them */
const SUBMIT_KEYS = new Set([
  "\x1b\r",
  "\x1b\n",
  "\x1b[13;5u",
  "\x1b[13;2u",
  "\x1b[13;3u",
  "\x1b[27;5;13~",
  "\x1b[27;2;13~",
  "\x1b[27;3;13~",
]);

/** Keys that only move the cursor or edit the current line */
const EDIT_KEYS: Record<string, (editor: LineEditor) => void> = {
  "\x7f": (editor) => editor.backspace(),
  "\b": (editor) => editor.backspace(),
  "\x15": (editor) => editor.deleteToStart(),
  "\x1b[D": (editor) => editor.left(),
  "\x1b[C": (editor) => editor.right(),
  "\x1b[H": (editor) => editor.home(),
  "\x1bOH": (editor) => editor.home(),
  "\x01": (editor) => editor.home(),
  "\x1b[F": (editor) => editor.end(),
  "\x1bOF": (editor) => editor.end(),
  "\x05": (editor) => editor.end(),
  "\t": (editor) => editor.insert("  "),
};

export async function runRepl(args: string[]): Promise<number> {
  const { values } = parseArgs({
    args,
    allowNegative: true,
    options: { ...displayFlags, help: { type: "boolean", short: "h" } },
  });
  if (values.help) {
    process.stdout.write(replHelp + "\n");
    return EXIT_OK;
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new UsageError("yak repl needs a terminal. Without one, pipe the code to yak debug -");
  }
  const display = readDisplayFlags(values);
  const repl = new Repl(createSession(await requireCompiler("repl")), display);
  return repl.run();
}

/**
 * The state of one session: the entries of the file, the views and options, and the
 * editor for the entry being typed
 */
class Repl {
  /** The entries that compiled, in order: together they are the file */
  private readonly entries: string[] = [];
  /** The name the file compiles as, so relative imports resolve from the current folder */
  private readonly filename = resolve("repl.tsx");
  /** The views each compile prints */
  private readonly views: Set<View>;
  /** Colors for stdout */
  private readonly styles: Styles = stdoutStyles();
  /** The editor of the entry being typed */
  private readonly editor: LineEditor;
  /** The last views without colors, for `.copy` */
  private lastPlain = "";
  /** The names the last added import held, so the note prints only when they change */
  private lastAdded = "";
  /** True once the session should end, after `.exit`, Ctrl+C or Ctrl+D */
  private closed = false;

  /** `session` holds the compiler, `display` the views and options from the flags */
  constructor(
    private readonly session: Session,
    private readonly display: Display,
  ) {
    this.views = new Set(display.views);
    this.editor = new LineEditor(out, {
      first: this.styles.yellow(PROMPTS.first),
      next: this.styles.yellow(PROMPTS.next),
    });
  }

  /** Reads keys until the session ends and returns the exit code */
  run(): Promise<number> {
    out(this.styles.gray("Alt+Enter compiles, .help lists the commands\n"));
    const restoreTerminal = enterRawMode({ bracketedPaste: true });
    const read = createInputReader();
    return new Promise((resolveExit) => {
      // Chunks are handled one after another: a compile must finish before the next key
      let busy = Promise.resolve();
      const onData = (chunk: string) => {
        busy = busy
          .then(() => this.handleChunk(read(chunk)))
          .catch((error) => {
            out(this.styles.red(String(error instanceof Error ? error.stack : error)) + "\n");
            this.editor.reset();
          })
          .then(async () => {
            if (!this.closed) return;
            process.stdin.off("data", onData);
            restoreTerminal();
            out("\n");
            await this.session.dispose();
            resolveExit(EXIT_OK);
          });
      };
      process.stdin.on("data", onData);
      this.editor.reset();
    });
  }

  /** Handles the keys and pastes of one chunk in order */
  private async handleChunk(inputs: ReturnType<ReturnType<typeof createInputReader>>) {
    for (const input of inputs) {
      if (this.closed) return;
      if (input.kind === "paste") this.editor.insert(input.text);
      else await this.handleKey(input.key);
    }
  }

  /** Handles one key: compile, Enter, quit, an edit or typed text */
  private async handleKey(key: string) {
    if (SUBMIT_KEYS.has(key)) return this.submit();
    if (key === "\r" || key === "\n") return this.enter();
    if (key === CTRL_C || key === CTRL_D) return this.interrupt(key);
    const edit = EDIT_KEYS[key];
    if (edit) return edit(this.editor);
    // Typed text goes in. Other keys, like the up and down arrows, do nothing.
    if (!/[\x00-\x1f\x7f]/.test(key)) this.editor.insert(key);
  }

  /** Ctrl+C or Ctrl+D quit on an empty entry. Ctrl+C also clears a started one. */
  private interrupt(key: string) {
    if (this.editor.text === "") {
      this.closed = true;
    } else if (key === CTRL_C) {
      out("^C\n");
      this.editor.reset();
    }
  }

  /** Enter runs a command, or starts a new line of the entry */
  private async enter() {
    const text = this.editor.text.trim();
    if (this.editor.lineCount === 1 && text.startsWith(".")) {
      out("\n");
      await this.runCommand(text);
      if (!this.closed) this.editor.reset();
      return;
    }
    if (text !== "") this.editor.newLine();
  }

  /** Adds the entry to the file and compiles it, or leaves it out when it fails */
  private async submit() {
    const text = this.editor.text;
    out("\n");
    if (text.trim() !== "") {
      this.entries.push(text);
      if (await this.compile()) {
        this.entries.pop();
        out(this.styles.gray("The entry is not part of the file. Fix it and compile again\n"));
      }
    }
    this.editor.reset();
  }

  /** Compiles the whole file and prints the views. Returns true when the code has errors. */
  private async compile(): Promise<boolean> {
    // A .yak.ts file the entries import may have changed
    await this.session.invalidate();
    const { code, added, prefixLength } = addMissingImports(this.entries.join("\n"));
    const addedText = added.join(", ");
    if (addedText !== "" && addedText !== this.lastAdded) {
      out(this.styles.gray(`added import { ${addedText} } from "@yak/react"\n`));
    }
    this.lastAdded = addedText;
    const result = await compileForTerminal(this.session, {
      ...this.display,
      views: [...this.views],
      code,
      filename: this.filename,
      prefixLength,
    });
    out(result.text);
    if (!result.failed) this.lastPlain = result.plain;
    return result.failed;
  }

  /** Compiles again after an option or a view changed, when there is code */
  private async recompile() {
    if (this.entries.length > 0) await this.compile();
  }

  /** Runs a line that starts with ".", like `.minify` or `.undo` */
  private async runCommand(command: string) {
    const toggle = OPTIONS.find((entry) => `.${entry.name}` === command);
    if (toggle) return this.toggleOption(toggle);
    if (command === ".jsx" || command === ".js" || command === ".css") {
      return this.toggleView(command.slice(1) as View);
    }
    const run = this.commands[command];
    if (run) return run();
    out(this.styles.red(`Unknown command ${command}, .help lists the commands\n`));
  }

  /** Turns an option like `minify` on or off and compiles again */
  private toggleOption({ option, name }: (typeof OPTIONS)[number]) {
    const options = this.display.options;
    options[option] = !options[option];
    out(this.styles.gray(`${name} ${options[option] ? "on" : "off"}\n`));
    return this.recompile();
  }

  /** Shows or hides a view and compiles again, one view always stays */
  private toggleView(view: View) {
    if (this.views.has(view) && this.views.size === 1) {
      out(this.styles.gray("at least one view stays on\n"));
      return;
    }
    if (this.views.has(view)) this.views.delete(view);
    else this.views.add(view);
    out(this.styles.gray(`views: ${[...this.views].join(", ")}\n`));
    return this.recompile();
  }

  /** The commands without an argument, by name */
  private readonly commands: Record<string, () => void | Promise<void>> = {
    ".clear": () => {
      this.entries.length = 0;
      out(this.styles.gray("cleared\n"));
    },
    ".undo": () => {
      this.entries.pop();
      const count = this.entries.length;
      out(this.styles.gray(`${count} ${count === 1 ? "entry" : "entries"} left\n`));
      return this.recompile();
    },
    ".show": () => {
      const source = this.entries.join("\n");
      out(source ? source + "\n" : this.styles.gray("the file is empty\n"));
    },
    ".editor": () => {
      this.editInEditor();
      return this.recompile();
    },
    ".copy": () => {
      copyToClipboard(this.lastPlain);
      out(this.styles.gray("copied\n"));
    },
    ".share": () => {
      const { code } = addMissingImports(this.entries.join("\n"));
      try {
        printShareLink(
          { filename: this.filename, code },
          this.display.options,
          [...this.views][0],
          true,
        );
      } catch (error) {
        if (!(error instanceof UsageError)) throw error;
        out(this.styles.red(error.message) + "\n");
      }
    },
    ".help": () => out(`${commandList()}\n`),
    ".exit": () => {
      this.closed = true;
    },
  };

  /** Opens the whole file in $VISUAL or $EDITOR, and takes the saved text as the only entry */
  private editInEditor() {
    const directory = mkdtempSync(join(tmpdir(), "yak-repl-"));
    try {
      const path = join(directory, "repl.tsx");
      writeFileSync(path, this.entries.join("\n"));
      const editor = process.env.VISUAL || process.env.EDITOR || "vi";
      // The variable may hold flags, like "code --wait", so the command runs in a shell
      const result = outsideRawMode(() =>
        spawnSync(`${editor} ${JSON.stringify(path)}`, { stdio: "inherit", shell: true }),
      );
      if (result.status !== 0) {
        out(this.styles.red(`${editor} failed, the file stays as it was\n`));
        return;
      }
      const text = readFileSync(path, "utf8").replace(/\n$/, "");
      this.entries.splice(0, this.entries.length, ...(text ? [text] : []));
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }
}

function out(text: string) {
  process.stdout.write(text);
}
