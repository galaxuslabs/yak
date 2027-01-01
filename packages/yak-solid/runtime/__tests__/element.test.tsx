// @ts-nocheck
// We are testing internal functionality which does not match
// 1:1 the API exposed to the user before compilation.
// Therefore types are not matching and need to be ignored.
import { createSignal, flush } from "solid-js";
import { beforeEach, expect, it } from "vitest";
import { YakThemeProvider } from "../context/index.ts";
import { css } from "../cssLiteral.ts";
import { elementClass as cls, styled, styledTag } from "../styled.ts";
import { renderInto } from "./testUtils.tsx";

// the same form as the tags of styledDom.tsx. `calls` counts the
// elements that print through this form
let calls = 0;
const button = styledTag((c, s, p, r) => {
  calls++;
  return <button {...r()} class={cls(c, p)} style={s(p)} />;
});
beforeEach(() => {
  calls = 0;
});

it("should print a fixed class through the element", () => {
  const Button = button("yB");
  const container = renderInto(() => <Button type="submit">text</Button>);

  const element = container.querySelector("button")!;
  expect(element.className).toBe("yB");
  expect(element.type).toBe("submit");
  expect(element.textContent).toBe("text");
});

it("should put the class of the author after the generated names", () => {
  const Button = button(0, ({ $on }) => "yB" + ($on ? " yB1" : ""));
  const container = renderInto(() => <Button class="mine" $on />);

  expect(container.querySelector("button")!.className).toBe("yB yB1 mine");
});

it("should give a folded wrapper of an attrs component the class order of the chain", () => {
  const Card = button.attrs({ class: "extra" })("yB");
  const Fancy = styled(Card)("yC");
  const folded = renderInto(() => <Card class="yC mine" />);
  const chain = renderInto(() => <Fancy class="mine" />);

  expect(chain.querySelector("button")!.className).toBe("yB yC mine extra");
  expect(folded.querySelector("button")!.className).toBe("yB yC mine extra");
});

it("should not repeat a class that the attrs function hands back", () => {
  const Button = button.attrs((props) => ({ ...props }))("yB");
  const container = renderInto(() => <Button class="mine" />);

  expect(container.querySelector("button")!.className).toBe("yB mine");
});

it("should let a css piece remove a class of the author", () => {
  const Button = button("yB", (_, classes) => {
    classes.delete("mine");
  });
  const container = renderInto(() => <Button class="mine other" />);

  expect(container.querySelector("button")!.className).toBe("yB other");
});

it("should keep $-props and the theme away from the element", () => {
  const Button = button(0, ({ $on }) => "yB" + ($on ? " yB1" : ""));
  const container = renderInto(() => <Button $on theme={() => ({})} data-id="1" />);

  const element = container.querySelector("button")!;
  expect(element.getAttributeNames().sort()).toEqual(["class", "data-id"]);
});

it("should update the class when a prop changes, without a new element", () => {
  const Button = button(0, ({ $on }) => "yB" + ($on ? " yB1" : ""));
  const [on, setOn] = createSignal(false);
  const container = renderInto(() => <Button $on={on()} />);

  const element = container.querySelector("button")!;
  expect(element.className).toBe("yB");

  setOn(true);
  flush();
  expect(element.className).toBe("yB yB1");
  expect(container.querySelector("button")).toBe(element);
});

it("should write CSS variables next to the style of the author", () => {
  // flag 2: the fold function writes CSS variables
  const Button = button(2, ({ $x }, style) => ((style["--yB1"] = $x + "px"), "yB"));
  const [x, setX] = createSignal(1);
  const container = renderInto(() => <Button $x={x()} style={{ color: "red" }} />);

  const element = container.querySelector("button")!;
  expect(element.className).toBe("yB");
  expect(element.style.getPropertyValue("--yB1")).toBe("1px");
  expect(element.style.color).toBe("red");

  setX(2);
  flush();
  expect(element.style.getPropertyValue("--yB1")).toBe("2px");
  expect(container.querySelector("button")).toBe(element);
});

it("should give the theme to a fold function that reads it", () => {
  // flag 1: the fold function reads the theme
  const Button = button(1, (props, style, theme) => "yB" + (theme().dark ? " yB1" : ""));
  const container = renderInto(() => (
    <YakThemeProvider theme={{ dark: true }}>
      <Button />
    </YakThemeProvider>
  ));

  expect(container.querySelector("button")!.className).toBe("yB yB1");
});

it("should print a chain through the element of its tag", () => {
  const Base = button(0, ({ $on }) => "yB" + ($on ? " yB1" : ""));
  const Child = styled(Base)(2, ({ $x }, style) => ((style["--yC1"] = $x + "px"), "yC"));
  const container = renderInto(() => <Child $on $x={3} title="t" />);

  const element = container.querySelector("button")!;
  expect(element.className).toBe("yB yB1 yC");
  expect(element.style.getPropertyValue("--yC1")).toBe("3px");
  expect(element.getAttributeNames().sort()).toEqual(["class", "style", "title"]);
});

it("should print a tag with attrs through the element", () => {
  const Button = button.attrs({ type: "button" })("yB");
  const container = renderInto(() => <Button class="mine" $on data-id="1" />);

  const element = container.querySelector("button")!;
  expect(element.className).toBe("yB mine");
  expect(element.type).toBe("button");
  expect(element.getAttributeNames().sort()).toEqual(["class", "data-id", "type"]);
  expect(calls).toBe(1);
});

it("should follow an attrs function that adds a key later", () => {
  const Button = button.attrs(({ $on }) => ($on ? { title: "on", class: "extra" } : {}))("yB");
  const [on, setOn] = createSignal(false);
  const container = renderInto(() => <Button $on={on()} />);

  const element = container.querySelector("button")!;
  expect(element.className).toBe("yB");
  expect(element.hasAttribute("title")).toBe(false);

  setOn(true);
  flush();
  expect(element.className).toBe("yB extra");
  expect(element.title).toBe("on");
  expect(container.querySelector("button")).toBe(element);
});

it("should print a block that is not folded through the element", () => {
  const Button = button("yB", ({ $on }) => $on && css("yB1"), { "--yB2": ({ $x }) => $x + "px" });
  const [x, setX] = createSignal(1);
  const container = renderInto(() => <Button class="mine" $on $x={x()} style="color: red" />);

  const element = container.querySelector("button")!;
  expect(element.className).toBe("yB yB1 mine");
  expect(element.style.getPropertyValue("--yB2")).toBe("1px");
  expect(element.style.color).toBe("red");
  expect(element.getAttributeNames().sort()).toEqual(["class", "style"]);
  expect(calls).toBe(1);

  setX(2);
  flush();
  expect(element.style.getPropertyValue("--yB2")).toBe("2px");
  expect(container.querySelector("button")).toBe(element);
});

it("should keep constant attrs on the folded path", () => {
  // the fold function reads $on from the attrs, and the author sets $x
  const Button = button.attrs({ type: "button", class: "extra", $on: true, style: "color: red" })(
    2,
    ({ $on, $x }, style) => ((style["--yB2"] = $x + "px"), "yB" + ($on ? " yB1" : "")),
  );
  const [x, setX] = createSignal(1);
  const container = renderInto(() => <Button class="mine" $x={x()} data-id="1" />);

  const element = container.querySelector("button")!;
  expect(element.className).toBe("yB yB1 mine extra");
  expect(element.style.color).toBe("red");
  expect(element.style.getPropertyValue("--yB2")).toBe("1px");
  expect(element.getAttributeNames().sort()).toEqual(["class", "data-id", "style", "type"]);

  setX(2);
  flush();
  expect(element.style.getPropertyValue("--yB2")).toBe("2px");
  expect(container.querySelector("button")).toBe(element);
});

it("should give the theme of constant attrs to the fold function", () => {
  const Button = button.attrs({ theme: () => ({ dark: true }) })(
    1,
    (props, style, theme) => "yB" + (theme().dark ? " yB1" : ""),
  );
  const container = renderInto(() => (
    <YakThemeProvider theme={{ dark: false }}>
      <Button />
    </YakThemeProvider>
  ));

  expect(container.querySelector("button")!.className).toBe("yB yB1");
});

it("should let attrs of a child win over attrs of its parent", () => {
  const Base = button.attrs({ type: "button", title: "base" })("yB");
  const Child = styled(Base).attrs({ title: "child", class: "extra" })("yC");
  const container = renderInto(() => <Child />);

  const element = container.querySelector("button")!;
  expect(element.className).toBe("yB yC extra");
  expect(element.type).toBe("button");
  expect(element.title).toBe("child");
});

// this file compiles without SSR, where Solid rejects a template that the
// browser parses in a different way
it("should compile and print the html tag in a client-only app", async () => {
  const { __yak_html } = await import("../styledDom.tsx");
  const Html = __yak_html("yH");
  const container = renderInto(() => <Html lang="en" />);

  const element = container.querySelector("html")!;
  expect(element.className).toBe("yH");
  expect(element.lang).toBe("en");
});
