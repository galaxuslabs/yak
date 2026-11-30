import { test, expect } from "@playwright/test";
import { withTestEnv } from "yak-e2e";

test(
  "folding keeps the styles",
  withTestEnv("fold-keeps-styles", async (testEnv, page) => {
    await page.goto(testEnv.url);

    const elements = page.locator("[data-expect]");
    // an empty page must not pass
    await expect(elements).toHaveCount(98);

    // one check for all elements, so a failure lists every wrong one
    const wrongWidths = () =>
      elements.evaluateAll((all) =>
        (all as HTMLElement[])
          .map((element) => ({ element, width: getComputedStyle(element).width }))
          .filter(({ element, width }) => width !== element.dataset.expect)
          .map(({ element, width }) => `${element.title}: ${width}, not ${element.dataset.expect}`),
      );
    await expect.poll(wrongWidths).toEqual([]);
  }),
);
