/**
 * The yak mascot that `yak` alone prints above the help in a terminal.
 *
 * mascot.ansi holds the picture as finished terminal output: 23 lines of half block
 * characters with 24-bit colors, 50 columns wide. The file sits next to package.json, so
 * src/ and dist/ both reach it as ../mascot.ansi.
 */
import { readFileSync } from "node:fs";

const MASCOT_URL = new URL("../mascot.ansi", import.meta.url);
const MASCOT_WIDTH = 50;
const MASCOT_HEIGHT = 23;

/**
 * The mascot, or "" when it would get in the way or show as noise:
 * - colors are off, see supportsColor in output.ts, so agents and pipes never get it;
 * - the terminal has no 24-bit colors, where the escape codes turn into wrong colors;
 * - the terminal is narrower than the picture, or too short to show it and the help
 *   together, so the help never scrolls out of sight.
 *
 * `helpLines` counts the lines of the help text, which ends with a line break, so the count
 * includes the line of the next shell prompt. The extra line is the command the person typed.
 */
export function mascot(colors: boolean, helpLines: number): string {
  if (!colors || !/^(truecolor|24bit)$/.test(process.env.COLORTERM ?? "")) return "";
  const { columns = 0, rows = 0 } = process.stdout;
  if (columns < MASCOT_WIDTH || rows < MASCOT_HEIGHT + helpLines + 1) return "";
  try {
    return readFileSync(MASCOT_URL, "utf8");
  } catch {
    return "";
  }
}
