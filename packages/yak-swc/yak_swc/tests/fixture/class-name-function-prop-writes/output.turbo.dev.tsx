import { css, styled, __yak_cssValue } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "data:text/css+isolated;base64,LmlucHV0X1NoYXJlZF9tN3VCQnUgewogIGxlZnQ6IHZhcigtLWlucHV0X1NoYXJlZF9fbGVmdF9tN3VCQnUpOwogIHRvcDogdmFyKC0taW5wdXRfU2hhcmVkX190b3BfbTd1QkJ1KTsKfS5pbnB1dF9NZW1iZXJfX19tN3VCQnUgewogIGNvbG9yOiByZWQ7Cn0uaW5wdXRfRGVsZXRlX19fbTd1QkJ1IHsKICBjb2xvcjogcmVkOwp9LmlucHV0X1BhcmVuc19fX203dUJCdSB7CiAgY29sb3I6IHJlZDsKfS5pbnB1dF9QYXR0ZXJuX19fbTd1QkJ1IHsKICBjb2xvcjogcmVkOwp9LmlucHV0X1NoYWRvd2VkX19fbTd1QkJ1IHsKICBjb2xvcjogcmVkOwp9LmlucHV0X1Byb3BlcnR5X19fbTd1QkJ1IHsKICBjb2xvcjogcmVkOwp9";
// a write to a prop stops the fold, see `fail_for_write`
// both functions read the same prop
const Shared = /*YAK Extracted CSS:
.input_Shared_m7uBBu {
  left: var(--input_Shared__left_m7uBBu);
  top: var(--input_Shared__top_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_p("input_Shared_m7uBBu", {
    "--input_Shared__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(({ $n })=>$n++, "px"),
    "--input_Shared__top_m7uBBu": /*#__PURE__*/ __yak_cssValue(({ $n })=>$n, "px")
}), {
    "displayName": "Shared"
});
const Member = /*YAK Extracted CSS:
.input_Member___m7uBBu {
  color: red;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_p("input_Member_m7uBBu", (p)=>p.$n-- > 0 && /*#__PURE__*/ css("input_Member___m7uBBu")), {
    "displayName": "Member"
});
const Delete = /*YAK Extracted CSS:
.input_Delete___m7uBBu {
  color: red;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_p("input_Delete_m7uBBu", (p)=>(delete p.$n) && /*#__PURE__*/ css("input_Delete___m7uBBu")), {
    "displayName": "Delete"
});
const Parens = /*YAK Extracted CSS:
.input_Parens___m7uBBu {
  color: red;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_p("input_Parens_m7uBBu", ({ $n })=>($n = 1) && /*#__PURE__*/ css("input_Parens___m7uBBu")), {
    "displayName": "Parens"
});
const Pattern = /*YAK Extracted CSS:
.input_Pattern___m7uBBu {
  color: red;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_p("input_Pattern_m7uBBu", (p)=>[
        1
    ].map(()=>([p.$n] = [
            2
        ])) && /*#__PURE__*/ css("input_Pattern___m7uBBu")), {
    "displayName": "Pattern"
});
// folds: the inner `$n` is the parameter of the inner arrow function
const Shadowed = /*YAK Extracted CSS:
.input_Shadowed___m7uBBu {
  color: red;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_p(0, ({ $n })=>"input_Shadowed_m7uBBu" + ($n > 0 && [
        1
    ].map(($n)=>$n++)[0] > 0 ? " input_Shadowed___m7uBBu" : "")), {
    "displayName": "Shadowed"
});
// folds: `$n.count` is a property of the value and not the prop
const Property = /*YAK Extracted CSS:
.input_Property___m7uBBu {
  color: red;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_p(0, ({ $n })=>"input_Property_m7uBBu" + ($n.count++ > 0 ? " input_Property___m7uBBu" : "")), {
    "displayName": "Property"
});
export const usages = <>
    <Shared $n={3}/>
    <Member $n={1}/>
    <Delete $n={1}/>
    <Parens $n={1}/>
    <Pattern $n={1}/>
    <p className={"input_Shadowed_m7uBBu" + (1 > 0 && [
    1
].map(($n)=>$n++)[0] > 0 ? " input_Shadowed___m7uBBu" : "")}/>
    <p className={((__yak_$n)=>"input_Property_m7uBBu" + (__yak_$n.count++ > 0 ? " input_Property___m7uBBu" : ""))({
    count: 1
})}/>
  </>;
