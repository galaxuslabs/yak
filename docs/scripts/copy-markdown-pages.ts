// Copies the Markdown of each docs page to its page URL plus ".md", where the llms.txt format
// expects it: out/llms.mdx/docs/getting-started/content.md -> out/docs/getting-started.md
// A route cannot serve that URL: a segment like "getting-started.md" cannot be dynamic in part,
// and GitHub Pages serves the static export without rewrites or an Accept header switch.
// Runs after `next build`, so `next dev` has no such files.
import { copyFile, readdir } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FROM = join(root, "out/llms.mdx/docs");
const TO = join(root, "out/docs");

const files = (await readdir(FROM, { recursive: true })).filter(
  (file) => file === "content.md" || file.endsWith("/content.md"),
);
for (const file of files) {
  const slug = dirname(file);
  // The docs index has no slug, so its copy is out/docs.md
  const target = slug === "." ? `${TO}.md` : join(TO, `${slug}.md`);
  await copyFile(join(FROM, file), target);
}
console.log(`Copied ${files.length} Markdown pages to ${relative(root, TO)}/<slug>.md`);
