import { atoms, css, styled, __yak_cssValue } from "@yak/react/internal";
import { outlined, colors, spacing } from "./other";
import * as __yak from "@yak/react/internal";
import "./input.yak.css!=!./input?./input.yak.css";
const local = /*#__PURE__*/ css();
const Wrapped = /*YAK Extracted CSS:
.ym7uBBu2 {
  --yak-css-import: url("./other:outlined",mixin);
}
*/ /*#__PURE__*/ __yak.__yak_div(0, ({ $on })=>"ym7uBBu1" + ($on ? " ym7uBBu2" : ""));
const Local = /*YAK Extracted CSS:
.ym7uBBu4 {
  outline: 3px solid red;
}
*/ /*#__PURE__*/ __yak.__yak_div(0, ({ $on })=>"ym7uBBu3" + ($on ? " ym7uBBu4" : ""));
const Atoms = /*#__PURE__*/ __yak.__yak_div(0, ({ $on })=>"ym7uBBu5" + ($on ? " shadow-md" : ""));
const PropertyValue = /*YAK Extracted CSS:
.ym7uBBu6 {
  color: var(--ym7uBBu7);
  padding: var(--ym7uBBu8);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $on }, style)=>"ym7uBBu6" + (style["--ym7uBBu7"] = `${$on ? colors.primary : colors.secondary}`, style["--ym7uBBu8"] = /*#__PURE__*/ __yak_cssValue($on && spacing, "px"), ""));
