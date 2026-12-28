import { expect, test } from "@playwright/test";
import { withTestEnv } from "yak-e2e";

// in the order of the page
const PARTS = [
  "static-button-icon",
  "static-button-child",
  "dynamic-button-icon",
  "dynamic-button-child",
  "titled-button-icon",
  "titled-button-child",
  "attrs-button-icon",
  "attrs-button-child",
  "static-box-child",
  "class-box-child",
  "titled-box-child",
  "dynamic-box-child",
  "dynamic-titled-box-child",
  "variable-box-child",
  "variable-titled-box-child",
  "attrs-box-child",
];

test(
  "creates each JSX prop one time and keeps it interactive",
  withTestEnv("jsx-prop", async (testEnv, page) => {
    if (testEnv.framework === "solid") {
      // the server html before any script runs: a second read on the server
      // prints nothing more, but it shifts the hydration keys
      const html = await (await page.request.get(testEnv.url)).text();
      for (const id of PARTS) {
        expect(html.split(`data-testid="${id}"`).length - 1, `server html has one ${id}`).toBe(1);
      }
    }

    await page.goto(testEnv.url);
    for (const id of PARTS) {
      const part = page.getByTestId(id);
      await expect(part).toHaveCount(1);
      // a part that hydration did not attach stays at 0, so retry until the
      // handler is there and then make sure that one click counts one time
      await expect(async () => {
        await part.click();
        await expect(part).not.toHaveText(`${id} 0`, { timeout: 250 });
      }).toPass();
    }

    if (testEnv.framework === "solid") {
      // a second read creates a second Part, also when the server and the
      // client agree. a production build gives no warning for it
      expect(
        await page.evaluate(() => (globalThis as { __partsCreated?: number }).__partsCreated),
      ).toBe(PARTS.length);
      // the icon comes before the children in each button
      for (const button of ["static", "dynamic", "titled", "attrs"]) {
        const order = await page
          .getByTestId(`${button}-button-icon`)
          .evaluate((icon) => icon.nextElementSibling?.getAttribute("data-testid"));
        expect(order).toBe(`${button}-button-child`);
      }
    }
  }),
);
