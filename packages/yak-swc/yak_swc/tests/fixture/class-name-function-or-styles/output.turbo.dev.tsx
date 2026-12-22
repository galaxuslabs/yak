import { atoms, css, styled } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "data:text/css+isolated;base64,LmlucHV0X0FuZExlZnRfbTd1QkJ1IHsKICBjb2xvcjogYmxhY2s7Cn0KLmlucHV0X0FuZExlZnRfX1wkb25fbTd1QkJ1IHsKICBjb2xvcjogcmVkOwp9Ci5pbnB1dF9BbmRMZWZ0X19fbTd1QkJ1IHsKICBjb2xvcjogYmx1ZTsKfS5pbnB1dF9UZXJuYXJ5Q29uc19fX203dUJCdSB7CiAgY29sb3I6IGJsdWU7Cn0uaW5wdXRfVGVybmFyeUFsdF9fbm90X1wkb25fbTd1QkJ1IHsKICBjb2xvcjogcmVkOwp9Ci5pbnB1dF9UZXJuYXJ5QWx0X19fbTd1QkJ1IHsKICBjb2xvcjogYmx1ZTsKfS5pbnB1dF9DaGFpbl9fbm90X1wkb2ZmLWFuZC1cJG9uX203dUJCdSB7CiAgY29sb3I6IHJlZDsKfQouaW5wdXRfQ2hhaW5fX19tN3VCQnUgewogIGNvbG9yOiBibHVlOwp9LmlucHV0X05hbWVJbkNvbmRpdGlvbl9fX203dUJCdSB7CiAgY29sb3I6IGJsdWU7Cn0uaW5wdXRfTGl0ZXJhbHNfX19tN3VCQnUgewogIGNvbG9yOiBibHVlOwp9LmlucHV0X1Jlc2VydmVkUHJvcF9fcF9jbGFzc19tN3VCQnUgewogIGNvbG9yOiBibHVlOwp9LmlucHV0X1RoZW1lTWVtYmVyX190aGVtZV9vZmZfbTd1QkJ1IHsKICBjb2xvcjogYmx1ZTsKfS5pbnB1dF9NZW1iZXJPZkNhbGxfX19tN3VCQnUgewogIGNvbG9yOiBibHVlOwp9LmlucHV0X01lbWJlck9mT3B0aW9uYWxDYWxsX19fbTd1QkJ1IHsKICBjb2xvcjogYmx1ZTsKfS5pbnB1dF9UZXJuYXJ5Qm90aF9fXCRvbi1hbmQtXCRiaWdfbTd1QkJ1IHsKICBjb2xvcjogcmVkOwp9Ci5pbnB1dF9UZXJuYXJ5Qm90aF9fX203dUJCdSB7CiAgY29sb3I6IGJsdWU7Cn0uaW5wdXRfQW5kT3JfX1wkb24tYW5kLW5vdF9cJGJpZ19tN3VCQnUgewogIGNvbG9yOiByZWQ7Cn0KLmlucHV0X0FuZE9yX19fbTd1QkJ1IHsKICBjb2xvcjogYmx1ZTsKfS5pbnB1dF9OdWxsaXNoX19fbTd1QkJ1IHsKICBjb2xvcjogcmVkOwp9Ci5pbnB1dF9OdWxsaXNoX19fbTd1QkJ1LTAxIHsKICBjb2xvcjogYmx1ZTsKfS5pbnB1dF9TdG9yZWROYW1lX19fbTd1QkJ1IHsKICBjb2xvcjogYmx1ZTsKfS5pbnB1dF9TdG9yZWRPcHRpb25hbE1lbWJlcl9fX203dUJCdSB7CiAgY29sb3I6IGJsdWU7Cn0uaW5wdXRfU3RvcmVkSW5PYmplY3RfX19tN3VCQnUgewogIGNvbG9yOiBibHVlOwp9LmlucHV0X09wdGlvbmFsQ2FsbF9fX203dUJCdSB7CiAgY29sb3I6IGJsdWU7Cn0=";
const flex = atoms("flex");
const IS_BETA = true;
// These components fold. A css or atoms call is always truthy, so blue only
// applies when the left side returns no such call
export const AndLeft = /*YAK EXPORTED STYLED:AndLeft:input_AndLeft_m7uBBu*//*YAK Extracted CSS:
.input_AndLeft_m7uBBu {
  color: black;
}
.input_AndLeft__\$on_m7uBBu {
  color: red;
}
.input_AndLeft___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_button(0, ({ $on })=>"input_AndLeft_m7uBBu" + ($on ? " input_AndLeft__$on_m7uBBu" : " input_AndLeft___m7uBBu")), {
    "displayName": "AndLeft"
});
export const TernaryCons = /*YAK EXPORTED STYLED:TernaryCons:input_TernaryCons_m7uBBu*//*YAK Extracted CSS:
.input_TernaryCons___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(0, ({ $on, $off })=>"input_TernaryCons_m7uBBu" + ($on ? " text-red" : $off ? "" : " input_TernaryCons___m7uBBu")), {
    "displayName": "TernaryCons"
});
export const TernaryAlt = /*YAK EXPORTED STYLED:TernaryAlt:input_TernaryAlt_m7uBBu*//*YAK Extracted CSS:
.input_TernaryAlt__not_\$on_m7uBBu {
  color: red;
}
.input_TernaryAlt___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(0, ({ $on })=>"input_TernaryAlt_m7uBBu" + ($on ? undefined ? "" : " input_TernaryAlt___m7uBBu" : " input_TernaryAlt__not_$on_m7uBBu")), {
    "displayName": "TernaryAlt"
});
export const Chain = /*YAK EXPORTED STYLED:Chain:input_Chain_m7uBBu*//*YAK Extracted CSS:
.input_Chain__not_\$off-and-\$on_m7uBBu {
  color: red;
}
.input_Chain___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(0, ({ $off, $on })=>"input_Chain_m7uBBu" + ($off ? "" : $on ? " input_Chain__not_$off-and-$on_m7uBBu" : null ? "" : " input_Chain___m7uBBu")), {
    "displayName": "Chain"
});
// These components fold. The left side can only return a literal, a prop read, the result
// of a comparison or the result of a call that starts with a prop
export const NameInCondition = /*YAK EXPORTED STYLED:NameInCondition:input_NameInCondition_m7uBBu*//*YAK Extracted CSS:
.input_NameInCondition___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(0, ({ $off })=>"input_NameInCondition_m7uBBu" + (IS_BETA && $off || $off === IS_BETA ? "" : " input_NameInCondition___m7uBBu")), {
    "displayName": "NameInCondition"
});
export const Literals = /*YAK EXPORTED STYLED:Literals:input_Literals_m7uBBu*//*YAK Extracted CSS:
.input_Literals___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(0, ({ $label })=>"input_Literals_m7uBBu" + (($label === void 0 ? "none" : $label) || `${$label === void 0 ? "none" : $label}` ? "" : " input_Literals___m7uBBu")), {
    "displayName": "Literals"
});
export const ReservedProp = /*YAK EXPORTED STYLED:ReservedProp:input_ReservedProp_m7uBBu*//*YAK Extracted CSS:
.input_ReservedProp__p_class_m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(0, ({ class: __yak_class })=>"input_ReservedProp_m7uBBu" + (__yak_class ? "" : " input_ReservedProp__p_class_m7uBBu")), {
    "displayName": "ReservedProp"
});
export const ThemeMember = /*YAK EXPORTED STYLED:ThemeMember:input_ThemeMember_m7uBBu*//*YAK Extracted CSS:
.input_ThemeMember__theme_off_m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(1, ({}, style, theme)=>"input_ThemeMember_m7uBBu" + (theme.off ? "" : " input_ThemeMember__theme_off_m7uBBu")), {
    "displayName": "ThemeMember"
});
export const MemberOfCall = /*YAK EXPORTED STYLED:MemberOfCall:input_MemberOfCall_m7uBBu*//*YAK Extracted CSS:
.input_MemberOfCall___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(0, ({ $label })=>"input_MemberOfCall_m7uBBu" + ($label!.trim().length ? "" : " input_MemberOfCall___m7uBBu")), {
    "displayName": "MemberOfCall"
});
export const MemberOfOptionalCall = /*YAK EXPORTED STYLED:MemberOfOptionalCall:input_MemberOfOptionalCall_m7uBBu*//*YAK Extracted CSS:
.input_MemberOfOptionalCall___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(0, ({ $label })=>"input_MemberOfOptionalCall_m7uBBu" + ($label?.trim().length ? "" : " input_MemberOfOptionalCall___m7uBBu")), {
    "displayName": "MemberOfOptionalCall"
});
// These components stay unfolded. The fold would write the class name of blue
// twice, or it does not know the operator
export const TernaryBoth = /*YAK EXPORTED STYLED:TernaryBoth:input_TernaryBoth_m7uBBu*//*YAK Extracted CSS:
.input_TernaryBoth__\$on-and-\$big_m7uBBu {
  color: red;
}
.input_TernaryBoth___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_TernaryBoth_m7uBBu", ({ $on, $big })=>($on ? $big && /*#__PURE__*/ css("input_TernaryBoth__$on-and-$big_m7uBBu") : $big) || /*#__PURE__*/ css("input_TernaryBoth___m7uBBu")), {
    "displayName": "TernaryBoth"
});
export const AndOr = /*YAK EXPORTED STYLED:AndOr:input_AndOr_m7uBBu*//*YAK Extracted CSS:
.input_AndOr__\$on-and-not_\$big_m7uBBu {
  color: red;
}
.input_AndOr___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_AndOr_m7uBBu", ({ $on, $big })=>$on && ($big || /*#__PURE__*/ css("input_AndOr__$on-and-not_$big_m7uBBu")) || /*#__PURE__*/ css("input_AndOr___m7uBBu")), {
    "displayName": "AndOr"
});
export const Nullish = /*YAK EXPORTED STYLED:Nullish:input_Nullish_m7uBBu*//*YAK Extracted CSS:
.input_Nullish___m7uBBu {
  color: red;
}
.input_Nullish___m7uBBu-01 {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_Nullish_m7uBBu", ({ $on })=>($on ?? /*#__PURE__*/ css("input_Nullish___m7uBBu")) || /*#__PURE__*/ css("input_Nullish___m7uBBu-01")), {
    "displayName": "Nullish"
});
// These components stay unfolded. The left side can return stored styles
export const StoredName = /*YAK EXPORTED STYLED:StoredName:input_StoredName_m7uBBu*//*YAK Extracted CSS:
.input_StoredName___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_StoredName_m7uBBu", ({ $on })=>$on && flex || /*#__PURE__*/ css("input_StoredName___m7uBBu")), {
    "displayName": "StoredName"
});
export const StoredOptionalMember = /*YAK EXPORTED STYLED:StoredOptionalMember:input_StoredOptionalMember_m7uBBu*//*YAK Extracted CSS:
.input_StoredOptionalMember___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_StoredOptionalMember_m7uBBu", ({ $size })=>sizes?.[$size] || /*#__PURE__*/ css("input_StoredOptionalMember___m7uBBu")), {
    "displayName": "StoredOptionalMember"
});
export const StoredInObject = /*YAK EXPORTED STYLED:StoredInObject:input_StoredInObject_m7uBBu*//*YAK Extracted CSS:
.input_StoredInObject___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_StoredInObject_m7uBBu", ({ $size })=>({
        s: flex
    })[$size] || /*#__PURE__*/ css("input_StoredInObject___m7uBBu")), {
    "displayName": "StoredInObject"
});
export const OptionalCall = /*YAK EXPORTED STYLED:OptionalCall:input_OptionalCall_m7uBBu*//*YAK Extracted CSS:
.input_OptionalCall___m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_OptionalCall_m7uBBu", ({ $label })=>pick?.($label) || /*#__PURE__*/ css("input_OptionalCall___m7uBBu")), {
    "displayName": "OptionalCall"
});
