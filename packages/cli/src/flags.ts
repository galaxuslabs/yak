/**
 * The view and option flags that `yak debug` and `yak repl` share, and the one table
 * that names each display option everywhere it shows up:
 *
 * ```
 * minify: --minify flag, .minify repl command, [m] watch key, minify=1 in a share link
 * ```
 *
 * `--raw` and `--bundler` work but stay out of the help: they show the inner steps of
 * a build, which people and agents rarely need
 */
import { defaultDisplayOptions, type DisplayOptions } from "./display.ts";
import { UsageError } from "./errors.ts";

export const VIEWS = ["jsx", "js", "css"] as const;
export type View = (typeof VIEWS)[number];

export const BUNDLERS = ["vite", "webpack", "turbopack"] as const;
export type Bundler = (typeof BUNDLERS)[number];

/** Each display option with its watch key and its label in the watch status line */
export const OPTIONS: { option: keyof DisplayOptions; name: string; key: string }[] = [
  { option: "minify", name: "minify", key: "m" },
  { option: "foldStatic", name: "fold", key: "f" },
  { option: "deadCodeElimination", name: "dce", key: "d" },
  { option: "showComments", name: "comments", key: "o" },
];

/** The parseArgs options of the shared flags */
export const displayFlags = {
  jsx: { type: "boolean" },
  js: { type: "boolean" },
  css: { type: "boolean" },
  minify: { type: "boolean" },
  comments: { type: "boolean" },
  fold: { type: "boolean" },
  dce: { type: "boolean" },
  raw: { type: "boolean" },
  bundler: { type: "string" },
} as const;

type FlagValues = Partial<Record<Exclude<keyof typeof displayFlags, "bundler">, boolean>> & {
  bundler?: string;
};

export type Display = {
  views: View[];
  options: DisplayOptions;
  bundler: Bundler;
  raw: boolean;
};

/** Turns the parsed flags into views and options. Any view flag replaces the default of JSX and CSS. */
export function readDisplayFlags(values: FlagValues): Display {
  const bundler = values.bundler ?? "vite";
  if (!isBundler(bundler)) {
    throw new UsageError(`--bundler must be one of ${BUNDLERS.join(", ")}, got "${bundler}"`);
  }
  const views = VIEWS.filter((view) => values[view]);
  return {
    views: views.length > 0 ? views : ["jsx", "css"],
    options: {
      minify: values.minify ?? defaultDisplayOptions.minify,
      showComments: values.comments ?? defaultDisplayOptions.showComments,
      foldStatic: values.fold ?? defaultDisplayOptions.foldStatic,
      deadCodeElimination: values.dce ?? defaultDisplayOptions.deadCodeElimination,
    },
    bundler,
    raw: values.raw ?? false,
  };
}

function isBundler(name: string): name is Bundler {
  return (BUNDLERS as readonly string[]).includes(name);
}
