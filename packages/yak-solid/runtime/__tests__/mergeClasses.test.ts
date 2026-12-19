import { describe, expect, it } from "vitest";
import { mergeClasses } from "../internals/mergeClasses.js";

describe("mergeClasses", () => {
  it("puts the user string before the yak class", () => {
    expect(mergeClasses("user", "yX")).toBe("user yX");
  });

  it("returns the yak class when the user value is falsy", () => {
    expect(mergeClasses(undefined, "yX")).toBe("yX");
    expect(mergeClasses(false, "yX")).toBe("yX");
    expect(mergeClasses("", "yX")).toBe("yX");
  });

  it("normalizes Solid array class values", () => {
    expect(mergeClasses(["a", false && "b", "c"], "yX")).toBe("a c yX");
  });

  it("normalizes Solid object class values", () => {
    expect(mergeClasses({ on: true, off: false }, "yX")).toBe("on yX");
  });
});
