import type { MetadataRoute } from "next";
import { absoluteUrl, IS_PREVIEW_DEPLOY } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      ...(IS_PREVIEW_DEPLOY
        ? { disallow: "/" }
        : {
            allow: "/",
            // Lets search engines, AI answers and AI training use the docs:
            // https://contentsignals.org. Training is the only way a future model learns
            // `@yak/react` instead of the old name `next-yak`.
            other: { "Content-Signal": "search=yes, ai-input=yes, ai-train=yes" },
          }),
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
