/**
 * Adds the yak import that a snippet leaves out:
 *
 * ```tsx
 * const Box = styled.div`color: red;`;
 * // becomes
 * import { styled } from "@yak/react"; const Box = styled.div`color: red;`;
 * ```
 *
 * Without the import yak-swc leaves the snippet alone. That is what a real build does,
 * but rarely what someone who types a snippet wants. The import goes in front of the
 * first line, so lines keep their numbers, and `prefixLength` lets the caller move
 * the columns of errors on the first line back. Files given by path never get an
 * import: they must compile as the build sees them.
 */
const YAK_NAMES = ["styled", "css", "keyframes"] as const;

export function addMissingImports(code: string): {
  code: string;
  added: string[];
  prefixLength: number;
} {
  const searchable = stripStringsAndComments(code);
  const added = YAK_NAMES.filter(
    (name) => isUsed(searchable, name) && !isImported(code, name) && !isDeclared(searchable, name),
  );
  if (added.length === 0) return { code, added, prefixLength: 0 };
  const prefix = `import { ${added.join(", ")} } from "@yak/react"; `;
  return { code: prefix + code, added, prefixLength: prefix.length };
}

/** `styled.div`, `styled(Button)`, css`...`, keyframes`...`, but not `theme.css(` */
function isUsed(code: string, name: string): boolean {
  return new RegExp(`(?<![.\\w$])${name}\\s*[.(\`]`).test(code);
}

/** `import { css, styled as s } from "x"`, also when it spans lines or has no semicolon */
function isImported(code: string, name: string): boolean {
  const imports = code.matchAll(/\bimport\s+(?:type\s+)?([\w$\s{},*]+?)\s+from\s*["']/g);
  return [...imports].some(([, clause]) => new RegExp(`(?<![\\w$])${name}(?![\\w$])`).test(clause));
}

/** `const styled = ...` or `function css() {}`: the snippet brings its own */
function isDeclared(code: string, name: string): boolean {
  return new RegExp(`\\b(?:const|let|var|function|class)\\s+${name}(?![\\w$])`).test(code);
}

/**
 * Blanks out strings and comments, so `"css("` in a string doesn't count as a use.
 * Template literals stay: `styled.div` is used inside the `${}` of another template.
 */
function stripStringsAndComments(code: string): string {
  return code.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""');
}
