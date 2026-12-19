import { defineConfig } from "tsdown";

export default defineConfig([
  {
    entry: ["src/bin.ts"],
    format: ["esm"],
    platform: "node",
    target: "es2022",
    sourcemap: true,
    dts: false,
    /**
     * Every package import stays external: @swc/core, @yak/swc and @yak/react come from
     * the user's project at runtime, oxlint and prettier are dependencies
     */
    deps: { neverBundle: [/^[@a-zA-Z]/, /^node:/] },
    outExtensions: () => ({ js: ".js" }),
  },
  {
    entry: ["src/display.ts"],
    format: ["esm"],
    platform: "neutral",
    target: "es2022",
    sourcemap: true,
    dts: true,
    clean: false,
    deps: { neverBundle: [/^[@a-zA-Z]/] },
    outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
  },
]);
