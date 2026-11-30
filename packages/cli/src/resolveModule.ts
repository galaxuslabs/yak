/**
 * Finds the file behind an import, for the cross-file resolver and for `--share`.
 *
 * A bundler normally does this. The CLI runs without one and uses oxc-resolver, which
 * follows the rules of most bundlers. `./theme` finds `./theme.ts`, and `./theme.js`
 * finds it too. It reads folder index files, the `paths` of the nearest tsconfig.json
 * with its `extends`, and the `exports` of packages.
 */
import { ResolverFactory } from "oxc-resolver";

const resolver = new ResolverFactory({
  tsconfig: "auto",
  conditionNames: ["import", "module", "node", "default"],
  mainFields: ["module", "main"],
  extensions: [".tsx", ".ts", ".jsx", ".js", ".mts", ".mjs", ".cts", ".cjs", ".json"],
  /** TypeScript lets ESM code import "./theme.js" for the file theme.ts */
  extensionAlias: {
    ".js": [".ts", ".tsx", ".js", ".jsx"],
    ".mjs": [".mts", ".mjs"],
    ".cjs": [".cts", ".cjs"],
  },
});

/** The absolute path of `specifier` imported from the file `importer`, or null */
export function resolveModule(specifier: string, importer: string): string | null {
  // resolveFileSync finds the tsconfig.json above the importer, sync() would not
  return resolver.resolveFileSync(importer, specifier).path ?? null;
}
