import { test, expect } from "@playwright/test";
import { withTestEnv } from "yak-e2e";

const SOLID_SELECTS = ["static", "dynamic", "text", "native-options", "native-select", "for"];

test(
  "marks the option that matches the select's value",
  withTestEnv("select-value", async (testEnv, page) => {
    if (testEnv.framework === "solid") {
      // the server html before any script runs: the client sets the value
      // property during hydration and hides a missing selected attribute
      const html = await (await page.request.get(testEnv.url)).text();
      for (const id of SOLID_SELECTS) {
        const select = new RegExp(
          `<select\\b([^>]*data-testid="${id}"[^>]*)>(.*?)</select>`,
          "s",
        ).exec(html);
        expect(select, `server html has ${id}`).not.toBeNull();
        const [, attributes, content] = select!;
        expect(attributes, `${id} has no value attribute`).not.toMatch(/\svalue=/);
        const options = [...content.matchAll(/<option\b([^>]*)>/g)].map((match) => match[1]);
        expect(options, `options of ${id}`).toHaveLength(2);
        expect(options[0], `first option of ${id}`).not.toMatch(/\sselected\b/);
        expect(options[1], `second option of ${id}`).toMatch(/\sselected\b/);
      }
    }

    await page.goto(testEnv.url);
    const ids = testEnv.framework === "solid" ? SOLID_SELECTS : ["dynamic"];
    for (const id of ids) {
      const select = page.getByTestId(id);
      expect(
        await select.evaluate((element) => (element as HTMLSelectElement).selectedIndex),
        `selected option of ${id}`,
      ).toBe(1);
    }
    const dynamic = page.getByTestId("dynamic");
    await expect(dynamic).toHaveCSS("color", "rgb(255, 0, 0)");
    await expect(dynamic.locator("option").first()).toHaveCSS("color", "rgb(255, 0, 0)");
    await page.getByTestId("change").click();
    await expect(dynamic).toHaveValue("a");
  }),
);
