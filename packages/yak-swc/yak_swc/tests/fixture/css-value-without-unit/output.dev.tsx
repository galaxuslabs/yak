import { styled, css, __yak_cssValue } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "./input.yak.css!=!./input?./input.yak.css";
// The fold turns the value of a function without a unit into text like the
// unfolded runtime does: `` `${$color}` `` with `minify` and
// `__yak_cssValue($color, "")` without it, which throws in development. A
// direct value in a nested `css` is `` `${$color}` `` in both, because the
// unfolded runtime checks only functions. A value with a unit or a minus
// keeps the `__yak_cssValue` call it has.
export const WithoutUnit = /*YAK EXPORTED STYLED:WithoutUnit:input_WithoutUnit_m7uBBu*//*YAK Extracted CSS:
.input_WithoutUnit_m7uBBu {
  color: var(--input_WithoutUnit__color_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $color }, style)=>"input_WithoutUnit_m7uBBu" + (style["--input_WithoutUnit__color_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($color, ""), "")), {
    "displayName": "WithoutUnit"
});
export const WithoutUnitBlockBody = /*YAK EXPORTED STYLED:WithoutUnitBlockBody:input_WithoutUnitBlockBody_m7uBBu*//*YAK Extracted CSS:
.input_WithoutUnitBlockBody_m7uBBu {
  z-index: var(--input_WithoutUnitBlockBody__z-index_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $on }, style)=>"input_WithoutUnitBlockBody_m7uBBu" + (style["--input_WithoutUnitBlockBody__z-index_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($on ? 2 : undefined, ""), "")), {
    "displayName": "WithoutUnitBlockBody"
});
// a function in a nested `css` literal
export const NestedWithoutUnit = /*YAK EXPORTED STYLED:NestedWithoutUnit:input_NestedWithoutUnit_m7uBBu*//*YAK Extracted CSS:
.input_NestedWithoutUnit__\$on_m7uBBu {
  color: var(--input_NestedWithoutUnit__color_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $on, $color }, style)=>"input_NestedWithoutUnit_m7uBBu" + ($on ? " input_NestedWithoutUnit__$on_m7uBBu" + (style["--input_NestedWithoutUnit__color_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($color, ""), "") : "")), {
    "displayName": "NestedWithoutUnit"
});
// a direct value in a nested `css` literal, which can be `undefined` or `false`
export const NestedDirectAnd = /*YAK EXPORTED STYLED:NestedDirectAnd:input_NestedDirectAnd_m7uBBu*//*YAK Extracted CSS:
.input_NestedDirectAnd__\$on_m7uBBu {
  outline: var(--input_NestedDirectAnd__outline_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $on, $error }, style)=>"input_NestedDirectAnd_m7uBBu" + ($on ? " input_NestedDirectAnd__$on_m7uBBu" + (style["--input_NestedDirectAnd__outline_m7uBBu"] = `${$error && "4px solid red"}`, "") : "")), {
    "displayName": "NestedDirectAnd"
});
export const NestedDirectTernary = /*YAK EXPORTED STYLED:NestedDirectTernary:input_NestedDirectTernary_m7uBBu*//*YAK Extracted CSS:
.input_NestedDirectTernary__\$on_m7uBBu {
  color: var(--input_NestedDirectTernary__color_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $on, $color }, style)=>"input_NestedDirectTernary_m7uBBu" + ($on ? " input_NestedDirectTernary__$on_m7uBBu" + (style["--input_NestedDirectTernary__color_m7uBBu"] = `${$color ? $color : undefined}`, "") : "")), {
    "displayName": "NestedDirectTernary"
});
export const NestedDirectOptionalChain = /*YAK EXPORTED STYLED:NestedDirectOptionalChain:input_NestedDirectOptionalChain_m7uBBu*//*YAK Extracted CSS:
.input_NestedDirectOptionalChain__\$on_m7uBBu {
  background: var(--input_NestedDirectOptionalChain__background_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $on, $box }, style)=>"input_NestedDirectOptionalChain_m7uBBu" + ($on ? " input_NestedDirectOptionalChain__$on_m7uBBu" + (style["--input_NestedDirectOptionalChain__background_m7uBBu"] = `${$box?.bg}`, "") : "")), {
    "displayName": "NestedDirectOptionalChain"
});
export const WithUnit = /*YAK EXPORTED STYLED:WithUnit:input_WithUnit_m7uBBu*//*YAK Extracted CSS:
.input_WithUnit_m7uBBu {
  width: var(--input_WithUnit__width_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $w }, style)=>"input_WithUnit_m7uBBu" + (style["--input_WithUnit__width_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($w, "px"), "")), {
    "displayName": "WithUnit"
});
export const MinusWithoutUnit = /*YAK EXPORTED STYLED:MinusWithoutUnit:input_MinusWithoutUnit_m7uBBu*//*YAK Extracted CSS:
.input_MinusWithoutUnit_m7uBBu {
  z-index: var(--input_MinusWithoutUnit__z-index_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $z }, style)=>"input_MinusWithoutUnit_m7uBBu" + (style["--input_MinusWithoutUnit__z-index_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($z, "", true), "")), {
    "displayName": "MinusWithoutUnit"
});
// stays unfolded: a `let` keeps the folder from turning the block body into
// one expression, so the runtime writes `String(value)`
export const Unfolded = /*YAK EXPORTED STYLED:Unfolded:input_Unfolded_m7uBBu*//*YAK Extracted CSS:
.input_Unfolded_m7uBBu {
  width: var(--input_Unfolded__width_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_Unfolded_m7uBBu", {
    "--input_Unfolded__width_m7uBBu": ({ $w })=>{
        let w = $w;
        return w;
    }
}), {
    "displayName": "Unfolded"
});
