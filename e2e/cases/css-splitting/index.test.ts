import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { withTestEnv } from "yak-e2e";

/** Clicks until the lazy part shows up: a click before hydration does nothing */
async function openLazyPart(page: Page, buttonTestId: string) {
  await expect(async () => {
    await page.getByTestId(buttonTestId).click();
    await expect(page.getByTestId("price")).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });
}

test(
  "a lazy override wins over the component it extends",
  withTestEnv("css-splitting", async (testEnv, page) => {
    await page.goto(testEnv.url);
    await expect(page.getByTestId("page-only")).toHaveCSS("color", "rgb(10, 0, 0)");
    await expect(page.getByTestId("card")).toHaveCSS("color", "rgb(0, 20, 0)");
    await expect(page.getByTestId("badge")).toHaveCSS("color", "rgb(0, 0, 30)");

    await openLazyPart(page, "show-card");
    await expect(page.getByTestId("price")).toHaveCSS("color", "rgb(40, 40, 0)");
    await expect(page.getByTestId("highlighted-card")).toHaveCSS("color", "rgb(0, 200, 0)");
    await expect(page.getByTestId("card")).toHaveCSS("color", "rgb(0, 20, 0)");
  }),
);

test(
  "globalStyle in a lazy file applies only after the file loads",
  withTestEnv("css-splitting", async (testEnv, page) => {
    await page.goto(testEnv.url);
    await expect(page.getByTestId("card")).toHaveCSS("color", "rgb(0, 20, 0)");
    await expect(page.locator("body")).not.toHaveCSS("background-color", "rgb(4, 5, 6)");

    await openLazyPart(page, "show-global");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(4, 5, 6)");
  }),
);

test(
  "Turbopack merges component stylesheets that different chunks use",
  withTestEnv("css-splitting", async (testEnv, page) => {
    test.skip(!testEnv.bundlerDirName.endsWith("-turbopack"), "Turbopack only");
    test.skip(!mergesIsolatedCss(testEnv.bundlerDirName), "needs Next.js 16.6");

    await page.goto(testEnv.url);

    // The number of stylesheets with the rule of PageOnly, Card or Badge
    const stylesheets = await page.evaluate(
      (colors) =>
        [...document.styleSheets].filter((sheet) =>
          [...sheet.cssRules].some(
            (rule) => rule instanceof CSSStyleRule && colors.includes(rule.style.color),
          ),
        ).length,
      ["rgb(10, 0, 0)", "rgb(0, 20, 0)", "rgb(0, 0, 30)"],
    );
    expect(stylesheets).toBeGreaterThan(0);
    expect(stylesheets).toBeLessThan(3);
  }),
);

/** Next.js supports the `text/css+isolated` content type since 16.6 */
function mergesIsolatedCss(bundlerDirName: string): boolean {
  const packageJson = resolve(
    import.meta.dirname,
    "../../bundlers",
    bundlerDirName,
    "node_modules/next/package.json",
  );
  const [major, minor] = JSON.parse(readFileSync(packageJson, "utf-8")).version.split(".");
  return Number(major) > 16 || (Number(major) === 16 && Number(minor) >= 6);
}
