import { test, expect } from "@playwright/test";
import { withTestEnv } from "yak-e2e";

test(
  "undefined optional props keep wrapped component defaults with and without folding",
  withTestEnv("wrapped-component-undefined-props", async (testEnv, page) => {
    await page.goto(testEnv.url);

    const defaultButton = page.getByTestId("button-default");
    await expect(defaultButton).toHaveAttribute("type", "button");
    await expect(defaultButton).toHaveCSS("padding", "12px");

    for (const id of ["button-dynamic", "button-literal"]) {
      const submitButton = page.getByTestId(id);
      await expect(submitButton).toHaveAttribute("type", "submit");
      await expect(submitButton).toHaveCSS("padding", "12px");
    }
  }),
);
