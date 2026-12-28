import { atoms, css, styled } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "data:text/css+isolated;base64,LnltN3VCQnUgewogIGNvbG9yOiBibGFjazsKfQoueW03dUJCdTEgewogIGNvbG9yOiByZWQ7Cn0KLnltN3VCQnUyIHsKICBjb2xvcjogYmx1ZTsKfS55bTd1QkJ1NCB7CiAgY29sb3I6IGJsdWU7Cn0ueW03dUJCdTYgewogIGNvbG9yOiByZWQ7Cn0KLnltN3VCQnU3IHsKICBjb2xvcjogYmx1ZTsKfS55bTd1QkJ1OSB7CiAgY29sb3I6IHJlZDsKfQoueW03dUJCdUEgewogIGNvbG9yOiBibHVlOwp9LnltN3VCQnVDIHsKICBjb2xvcjogYmx1ZTsKfS55bTd1QkJ1RSB7CiAgY29sb3I6IGJsdWU7Cn0ueW03dUJCdUcgewogIGNvbG9yOiBibHVlOwp9LnltN3VCQnVJIHsKICBjb2xvcjogYmx1ZTsKfS55bTd1QkJ1SyB7CiAgY29sb3I6IGJsdWU7Cn0ueW03dUJCdU0gewogIGNvbG9yOiBibHVlOwp9LnltN3VCQnVPIHsKICBjb2xvcjogcmVkOwp9Ci55bTd1QkJ1UCB7CiAgY29sb3I6IGJsdWU7Cn0ueW03dUJCdVIgewogIGNvbG9yOiByZWQ7Cn0KLnltN3VCQnVTIHsKICBjb2xvcjogYmx1ZTsKfS55bTd1QkJ1VSB7CiAgY29sb3I6IHJlZDsKfQoueW03dUJCdVYgewogIGNvbG9yOiBibHVlOwp9LnltN3VCQnVYIHsKICBjb2xvcjogYmx1ZTsKfS55bTd1QkJ1WiB7CiAgY29sb3I6IGJsdWU7Cn0ueW03dUJCdWIgewogIGNvbG9yOiBibHVlOwp9LnltN3VCQnVkIHsKICBjb2xvcjogYmx1ZTsKfQ==";
const flex = atoms("flex");
const IS_BETA = true;
// These components fold. A css or atoms call is always truthy, so blue only
// applies when the left side returns no such call
export const AndLeft = /*YAK EXPORTED STYLED:AndLeft:ym7uBBu*//*YAK Extracted CSS:
.ym7uBBu {
  color: black;
}
.ym7uBBu1 {
  color: red;
}
.ym7uBBu2 {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_button(0, ({ $on })=>"ym7uBBu" + ($on ? " ym7uBBu1" : " ym7uBBu2"));
export const TernaryCons = /*YAK EXPORTED STYLED:TernaryCons:ym7uBBu3*//*YAK Extracted CSS:
.ym7uBBu4 {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div(0, ({ $on, $off })=>"ym7uBBu3" + ($on ? " text-red" : $off ? "" : " ym7uBBu4"));
export const TernaryAlt = /*YAK EXPORTED STYLED:TernaryAlt:ym7uBBu5*//*YAK Extracted CSS:
.ym7uBBu6 {
  color: red;
}
.ym7uBBu7 {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div(0, ({ $on })=>"ym7uBBu5" + ($on ? undefined ? "" : " ym7uBBu7" : " ym7uBBu6"));
export const Chain = /*YAK EXPORTED STYLED:Chain:ym7uBBu8*//*YAK Extracted CSS:
.ym7uBBu9 {
  color: red;
}
.ym7uBBuA {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div(0, ({ $off, $on })=>"ym7uBBu8" + ($off ? "" : $on ? " ym7uBBu9" : null ? "" : " ym7uBBuA"));
// These components fold. The left side can only return a literal, a prop read, the result
// of a comparison or the result of a call that starts with a prop
export const NameInCondition = /*YAK EXPORTED STYLED:NameInCondition:ym7uBBuB*//*YAK Extracted CSS:
.ym7uBBuC {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div(0, ({ $off })=>"ym7uBBuB" + (IS_BETA && $off || $off === IS_BETA ? "" : " ym7uBBuC"));
export const Literals = /*YAK EXPORTED STYLED:Literals:ym7uBBuD*//*YAK Extracted CSS:
.ym7uBBuE {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div(0, ({ $label })=>"ym7uBBuD" + (($label === void 0 ? "none" : $label) || `${$label === void 0 ? "none" : $label}` ? "" : " ym7uBBuE"));
export const ReservedProp = /*YAK EXPORTED STYLED:ReservedProp:ym7uBBuF*//*YAK Extracted CSS:
.ym7uBBuG {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div(0, ({ class: __yak_class })=>"ym7uBBuF" + (__yak_class ? "" : " ym7uBBuG"));
export const ThemeMember = /*YAK EXPORTED STYLED:ThemeMember:ym7uBBuH*//*YAK Extracted CSS:
.ym7uBBuI {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div(1, ({}, style, theme)=>"ym7uBBuH" + (theme.off ? "" : " ym7uBBuI"));
export const MemberOfCall = /*YAK EXPORTED STYLED:MemberOfCall:ym7uBBuJ*//*YAK Extracted CSS:
.ym7uBBuK {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div(0, ({ $label })=>"ym7uBBuJ" + ($label!.trim().length ? "" : " ym7uBBuK"));
export const MemberOfOptionalCall = /*YAK EXPORTED STYLED:MemberOfOptionalCall:ym7uBBuL*//*YAK Extracted CSS:
.ym7uBBuM {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div(0, ({ $label })=>"ym7uBBuL" + ($label?.trim().length ? "" : " ym7uBBuM"));
// These components stay unfolded. The fold would write the class name of blue
// twice, or it does not know the operator
export const TernaryBoth = /*YAK EXPORTED STYLED:TernaryBoth:ym7uBBuN*//*YAK Extracted CSS:
.ym7uBBuO {
  color: red;
}
.ym7uBBuP {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div("ym7uBBuN", ({ $on, $big })=>($on ? $big && /*#__PURE__*/ css("ym7uBBuO") : $big) || /*#__PURE__*/ css("ym7uBBuP"));
export const AndOr = /*YAK EXPORTED STYLED:AndOr:ym7uBBuQ*//*YAK Extracted CSS:
.ym7uBBuR {
  color: red;
}
.ym7uBBuS {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div("ym7uBBuQ", ({ $on, $big })=>$on && ($big || /*#__PURE__*/ css("ym7uBBuR")) || /*#__PURE__*/ css("ym7uBBuS"));
export const Nullish = /*YAK EXPORTED STYLED:Nullish:ym7uBBuT*//*YAK Extracted CSS:
.ym7uBBuU {
  color: red;
}
.ym7uBBuV {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div("ym7uBBuT", ({ $on })=>($on ?? /*#__PURE__*/ css("ym7uBBuU")) || /*#__PURE__*/ css("ym7uBBuV"));
// These components stay unfolded. The left side can return stored styles
export const StoredName = /*YAK EXPORTED STYLED:StoredName:ym7uBBuW*//*YAK Extracted CSS:
.ym7uBBuX {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div("ym7uBBuW", ({ $on })=>$on && flex || /*#__PURE__*/ css("ym7uBBuX"));
export const StoredOptionalMember = /*YAK EXPORTED STYLED:StoredOptionalMember:ym7uBBuY*//*YAK Extracted CSS:
.ym7uBBuZ {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div("ym7uBBuY", ({ $size })=>sizes?.[$size] || /*#__PURE__*/ css("ym7uBBuZ"));
export const StoredInObject = /*YAK EXPORTED STYLED:StoredInObject:ym7uBBua*//*YAK Extracted CSS:
.ym7uBBub {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div("ym7uBBua", ({ $size })=>({
        s: flex
    })[$size] || /*#__PURE__*/ css("ym7uBBub"));
export const OptionalCall = /*YAK EXPORTED STYLED:OptionalCall:ym7uBBuc*//*YAK Extracted CSS:
.ym7uBBud {
  color: blue;
}
*/ /*#__PURE__*/ __yak.__yak_div("ym7uBBuc", ({ $label })=>pick?.($label) || /*#__PURE__*/ css("ym7uBBud"));
