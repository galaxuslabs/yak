import { readFileSync } from "node:fs";
import { join } from "node:path";
import { docsLlms, getPagePublicMarkdownUrl, getPostsNewestFirst, source } from "@/lib/source";
import { absoluteUrl, SITE_DESCRIPTION } from "@/lib/site";

export const revalidate = false;

// The rules correct what models believe from styled-components and from `next-yak` up to v9.
// The file ships in the @yak/react package, and the "AI agents" docs page shows it as a block
// to paste into AGENTS.md. It reads "This project styles components with yak 10 ...: <rules>
// The docs for agents are at <llms.txt>", so this file keeps only the rules between the first
// and the last paragraph.
const rulesFile = readFileSync(
  join(process.cwd(), "../packages/yak-react/agent-rules.md"),
  "utf8",
).trim();
const AGENT_RULES = rulesFile.slice(rulesFile.indexOf("\n\n") + 2, rulesFile.lastIndexOf("\n\n"));
const AGENT_RULES_LEAD = "Rules for coding agents, where yak differs from styled-components:";

// The llms.txt format: https://llmstxt.org
export async function GET() {
  // `index()` titles the list with the root of the page tree ("ui" in meta.json) and links the
  // HTML pages relative to the site, so swap in the site name and absolute Markdown links
  const markdownUrls = new Map(
    source.getPages().map((page) => [page.url, absoluteUrl(getPagePublicMarkdownUrl(page))]),
  );
  const index = (await docsLlms.index())
    .replace(/^# .*\n/, "")
    .replace(/\]\((\/docs\/[^)]*)\)/g, (link, url: string) => `](${markdownUrls.get(url) ?? url})`);

  const posts = getPostsNewestFirst().map((post) => {
    const description = post.data.description ? `: ${post.data.description}` : "";
    return `- [${post.data.title}](${absoluteUrl(post.url)})${description}`;
  });

  const text = [
    "# yak",
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    AGENT_RULES_LEAD,
    "",
    AGENT_RULES,
    "",
    `Fetch the Markdown page you need from the list below. ${absoluteUrl("/llms-full.txt")} holds all pages in one file, which costs many times the tokens of one page.`,
    "",
    index.trim(),
    "",
    "## Blog",
    "",
    ...posts,
  ].join("\n");

  return new Response(`${text}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
