import { styled, css, __yak_cssValue } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "data:text/css+isolated;base64,LnltN3VCQnUgewogIGNvbG9yOiB2YXIoLS15bTd1QkJ1MSk7Cn0ueW03dUJCdTIgewogIHotaW5kZXg6IHZhcigtLXltN3VCQnUzKTsKfS55bTd1QkJ1NSB7CiAgY29sb3I6IHZhcigtLXltN3VCQnU2KTsKfS55bTd1QkJ1OCB7CiAgb3V0bGluZTogdmFyKC0teW03dUJCdTkpOwp9LnltN3VCQnVCIHsKICBjb2xvcjogdmFyKC0teW03dUJCdUMpOwp9LnltN3VCQnVFIHsKICBiYWNrZ3JvdW5kOiB2YXIoLS15bTd1QkJ1Rik7Cn0ueW03dUJCdUcgewogIHdpZHRoOiB2YXIoLS15bTd1QkJ1SCk7Cn0ueW03dUJCdUkgewogIHotaW5kZXg6IHZhcigtLXltN3VCQnVKKTsKfS55bTd1QkJ1SyB7CiAgd2lkdGg6IHZhcigtLXltN3VCQnVMKTsKfQ==";
// The fold turns the value of a function without a unit into text like the
// unfolded runtime does: `` `${$color}` `` with `minify` and
// `__yak_cssValue($color, "")` without it, which throws in development. A
// direct value in a nested `css` is `` `${$color}` `` in both, because the
// unfolded runtime checks only functions. A value with a unit or a minus
// keeps the `__yak_cssValue` call it has.
export const WithoutUnit = /*YAK EXPORTED STYLED:WithoutUnit:ym7uBBu*//*YAK Extracted CSS:
.ym7uBBu {
  color: var(--ym7uBBu1);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $color }, style)=>"ym7uBBu" + (style["--ym7uBBu1"] = `${$color}`, ""));
export const WithoutUnitBlockBody = /*YAK EXPORTED STYLED:WithoutUnitBlockBody:ym7uBBu2*//*YAK Extracted CSS:
.ym7uBBu2 {
  z-index: var(--ym7uBBu3);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $on }, style)=>"ym7uBBu2" + (style["--ym7uBBu3"] = `${$on ? 2 : undefined}`, ""));
// a function in a nested `css` literal
export const NestedWithoutUnit = /*YAK EXPORTED STYLED:NestedWithoutUnit:ym7uBBu4*//*YAK Extracted CSS:
.ym7uBBu5 {
  color: var(--ym7uBBu6);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $on, $color }, style)=>"ym7uBBu4" + ($on ? " ym7uBBu5" + (style["--ym7uBBu6"] = `${$color}`, "") : ""));
// a direct value in a nested `css` literal, which can be `undefined` or `false`
export const NestedDirectAnd = /*YAK EXPORTED STYLED:NestedDirectAnd:ym7uBBu7*//*YAK Extracted CSS:
.ym7uBBu8 {
  outline: var(--ym7uBBu9);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $on, $error }, style)=>"ym7uBBu7" + ($on ? " ym7uBBu8" + (style["--ym7uBBu9"] = `${$error && "4px solid red"}`, "") : ""));
export const NestedDirectTernary = /*YAK EXPORTED STYLED:NestedDirectTernary:ym7uBBuA*//*YAK Extracted CSS:
.ym7uBBuB {
  color: var(--ym7uBBuC);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $on, $color }, style)=>"ym7uBBuA" + ($on ? " ym7uBBuB" + (style["--ym7uBBuC"] = `${$color ? $color : undefined}`, "") : ""));
export const NestedDirectOptionalChain = /*YAK EXPORTED STYLED:NestedDirectOptionalChain:ym7uBBuD*//*YAK Extracted CSS:
.ym7uBBuE {
  background: var(--ym7uBBuF);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $on, $box }, style)=>"ym7uBBuD" + ($on ? " ym7uBBuE" + (style["--ym7uBBuF"] = `${$box?.bg}`, "") : ""));
export const WithUnit = /*YAK EXPORTED STYLED:WithUnit:ym7uBBuG*//*YAK Extracted CSS:
.ym7uBBuG {
  width: var(--ym7uBBuH);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $w }, style)=>"ym7uBBuG" + (style["--ym7uBBuH"] = /*#__PURE__*/ __yak_cssValue($w, "px"), ""));
export const MinusWithoutUnit = /*YAK EXPORTED STYLED:MinusWithoutUnit:ym7uBBuI*//*YAK Extracted CSS:
.ym7uBBuI {
  z-index: var(--ym7uBBuJ);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $z }, style)=>"ym7uBBuI" + (style["--ym7uBBuJ"] = /*#__PURE__*/ __yak_cssValue($z, "", true), ""));
// stays unfolded: a `let` keeps the folder from turning the block body into
// one expression, so the runtime writes `String(value)`
export const Unfolded = /*YAK EXPORTED STYLED:Unfolded:ym7uBBuK*//*YAK Extracted CSS:
.ym7uBBuK {
  width: var(--ym7uBBuL);
}
*/ /*#__PURE__*/ __yak.__yak_div("ym7uBBuK", {
    "--ym7uBBuL": ({ $w })=>{
        let w = $w;
        return w;
    }
});
