#!/usr/bin/env node
/**
 * The `yak` command. `yak` alone prints the help and never waits for input, because an
 * agent that runs it without a terminal would hang on a prompt.
 */
import { checkInstall, cliVersion, describeInstall } from "./compiler.ts";
import { debugHelp, runDebug } from "./debug.ts";
import { doctorHelp, runDoctor } from "./doctor.ts";
import { EXIT_OK, EXIT_USAGE, ISSUES_URL, UsageError } from "./errors.ts";
import { mascot } from "./mascot.ts";
import { stderrStyles, stdoutStyles, supportsColor } from "./output.ts";
import { replHelp, runRepl } from "./repl.ts";

const COMMANDS: Record<string, { run: (args: string[]) => Promise<number>; help: string }> = {
  doctor: { run: runDoctor, help: doctorHelp },
  debug: { run: runDebug, help: debugHelp },
  repl: { run: runRepl, help: replHelp },
};

/**
 * The help for a person at a terminal: one example per line and whether the compiler
 * is ready. `yak` alone stops there, `yak --help` adds the notes for agents
 */
function terminalHelp(withAgentNotes: boolean): string {
  const styles = stdoutStyles();
  const examples = [
    ["doctor", "src/Button.tsx", "", "check for common mistakes"],
    ["debug ", "src/Button.tsx", "", "show the JSX and CSS yak compiles it to"],
    ["debug ", "src/Button.tsx", " --watch", "recompile on every save"],
    ["debug ", "src/Button.tsx", " --share", "open it in the playground with a live preview"],
    ["repl  ", "", "", "compile code as you type it"],
  ];
  const width = Math.max(
    ...examples.map(([command, file, flag]) => `${command} ${file}${flag}`.length),
  );
  const lines = examples.map(([command, file, flag, description]) => {
    const padding = " ".repeat(width - `${command} ${file}${flag}`.length);
    return `  yak ${styles.bold(command)} ${styles.cyan(file)}${flag}${padding}  ${styles.gray(description)}`;
  });
  const install = checkInstall(process.cwd());
  const status = install.ok
    ? styles.green(`✔ ${install.text}`)
    : styles.yellow(`! ${install.text}`);
  return `${styles.bold(`yak ${cliVersion}`)}  lint yak code and see what yak compiles it to

${lines.join("\n")}

${status}

${docLinks(styles.link)}
${styles.gray("yak <command> --help shows the options of a command")}
${withAgentNotes ? `\n${AGENT_NOTES}` : styles.gray("yak --help adds the notes for agents and scripts\n")}`;
}

/** The docs of the CLI and of the lint rules that `yak doctor` runs */
function docLinks(link: (url: string) => string): string {
  return `Docs:        ${link("https://yak.style/docs/cli")}
Lint rules:  ${link("https://yak.style/docs/eslint-plugin")}
`;
}

/** The full help, which agents and scripts get */
function help(): string {
  return `yak ${cliVersion}: lint yak code and see what yak compiles it to

Usage: yak <command> [options]

Commands:
  doctor [files...]   check files with the yak lint rules and compile them
                      yak doctor src/Button.tsx
  debug <file>        print the JSX and CSS that yak compiles a file to
                      yak debug src/Button.tsx --css
                      yak debug src/Button.tsx --share   playground link with a live preview
  repl                compile code as you type it
                      yak repl

Run yak <command> --help for the options of a command.

Compiler: ${describeInstall(process.cwd())}

${AGENT_NOTES}
${docLinks((url) => url)}`;
}

const AGENT_NOTES = `For agents and scripts:
  Output without a terminal has no colors and no key hints.
  Views start with \`// jsx: <file>\`, \`// js: <file>\` and \`/* css: <file> */\`.
  A single view, like --css alone, prints without a header: yak debug a.tsx --css > a.css
  Compile errors print one per line: <file>:<line>:<column>  error  <message>
  yak doctor adds the rule: <file>:<line>:<column>  <error or warning>  <message>  <rule>
  The version line, notes and warnings go to stderr.
  Snippets: yak debug -e '<code>' or yak debug - < file.tsx, the same for yak doctor
  Exit codes: 0 ok, 1 lint or compile error, 2 bad flag, missing file, no @yak/react
              or a bug in yak: a crash, or it writes code that doesn't parse
`;

async function main(args: string[]): Promise<number> {
  const [command, ...rest] = args;
  if (command === undefined || command === "--help" || command === "-h") {
    if (!process.stdout.isTTY) {
      process.stdout.write(help());
      return EXIT_OK;
    }
    const text = terminalHelp(command !== undefined);
    // `yak` alone greets a person with the mascot, `yak --help` goes straight to the help
    const greeting =
      command === undefined ? mascot(supportsColor(process.stdout), text.split("\n").length) : "";
    process.stdout.write(greeting + text);
    return EXIT_OK;
  }
  if (command === "help") {
    if (rest[0] === undefined) return main([]);
    const entry = COMMANDS[rest[0]];
    if (!entry) {
      throw new UsageError(`Unknown command "${rest[0]}". Run yak --help for the commands`);
    }
    process.stdout.write(entry.help + "\n");
    return EXIT_OK;
  }
  if (command === "--version" || command === "-v") {
    process.stdout.write(`yak ${cliVersion}\n${describeInstall(process.cwd())}\n`);
    return EXIT_OK;
  }
  const entry = COMMANDS[command];
  if (!entry) throw new UsageError(`Unknown command "${command}". Run yak --help for the commands`);
  return entry.run(rest);
}

/**
 * npx runs a command in the nearest folder with a package.json, not in the folder it was
 * called from, so `npx @yak/cli debug Button.tsx` in `src/` would look for `./Button.tsx`.
 * npm keeps the folder the user called it from in INIT_CWD. `pnpm exec` stays in that
 * folder and sets INIT_CWD to it too.
 */
if (process.env.npm_command === "exec" && process.env.INIT_CWD) {
  process.chdir(process.env.INIT_CWD);
}

/**
 * Every error ends with exit code 2: a crash of the CLI must never look like exit code 1,
 * which means the code has a problem. parseArgs reports a bad flag with an error code
 * instead of a class.
 */
try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  const styles = stderrStyles();
  const isUsage =
    error instanceof UsageError ||
    (error instanceof Error && "code" in error && String(error.code).startsWith("ERR_PARSE_ARGS"));
  const text = isUsage
    ? (error as Error).message
    : `yak crashed. Please report this at ${ISSUES_URL}\n${error instanceof Error ? error.stack : String(error)}`;
  process.stderr.write(styles.red(text) + "\n");
  process.exitCode = EXIT_USAGE;
}
