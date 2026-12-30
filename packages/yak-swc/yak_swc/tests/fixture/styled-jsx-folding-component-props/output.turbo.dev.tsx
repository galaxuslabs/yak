import { css, styled } from "@yak/react/internal";
import { ImportedCard } from "./imported-card";
import * as __yak from "@yak/react/internal";
import "data:text/css;base64,LmlucHV0X1N0eWxlZEFycm93Q2FyZF9tN3VCQnUgewogIGNvbG9yOiByZWQ7Cn0uaW5wdXRfU3R5bGVkRnVuY3Rpb25DYXJkX203dUJCdSB7CiAgY29sb3I6IGJsdWU7Cn0uaW5wdXRfU3R5bGVkQWxpYXNBcnJvd0NhcmRfbTd1QkJ1IHsKICBjb2xvcjogbmF2eTsKfS5pbnB1dF9Ub2dnbGVCYXNlX19cJG9uX203dUJCdSB7CiAgY29sb3I6IGdyZWVuOwp9LmlucHV0X1N0eWxlZFRvZ2dsZV9tN3VCQnUgewogIHBhZGRpbmc6IDRweDsKfS5pbnB1dF9BdHRyc0Jhc2VfbTd1QkJ1IHsKICBjb2xvcjogcHVycGxlOwp9LmlucHV0X1N0eWxlZEF0dHJzX203dUJCdSB7CiAgbWFyZ2luOiAycHg7Cn0uaW5wdXRfTmF0aXZlX203dUJCdSB7CiAgY29sb3I6IG9yYW5nZTsKfS5pbnB1dF9TdHlsZWRJbXBvcnRfbTd1QkJ1IHsKICBjb2xvcjogdGVhbDsKfQ==";
const active = true;
// ordinary same-file components: the fold drops $props like the runtime does
const ArrowCard = (props: any)=><div {...props}/>;
const StyledArrowCard = /*YAK Extracted CSS:
.input_StyledArrowCard_m7uBBu {
  color: red;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ (styled(ArrowCard))("input_StyledArrowCard_m7uBBu"), {
    "displayName": "StyledArrowCard"
});
const FunctionCard = function(props: any) {
    return <div {...props}/>;
};
const StyledFunctionCard = /*YAK Extracted CSS:
.input_StyledFunctionCard_m7uBBu {
  color: blue;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ (styled(FunctionCard))("input_StyledFunctionCard_m7uBBu"), {
    "displayName": "StyledFunctionCard"
});
const AliasArrowCard = ArrowCard;
const StyledAliasArrowCard = /*YAK Extracted CSS:
.input_StyledAliasArrowCard_m7uBBu {
  color: navy;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ (styled(AliasArrowCard))("input_StyledAliasArrowCard_m7uBBu"), {
    "displayName": "StyledAliasArrowCard"
});
// nested yak components: the fold keeps $props for their own class names
const ToggleBase = /*YAK Extracted CSS:
.input_ToggleBase__\$on_m7uBBu {
  color: green;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_button(0, ({ $on })=>"input_ToggleBase_m7uBBu" + ($on ? " input_ToggleBase__$on_m7uBBu" : "")), {
    "displayName": "ToggleBase"
});
const StyledToggle = /*YAK Extracted CSS:
.input_StyledToggle_m7uBBu {
  padding: 4px;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ (styled(ToggleBase))("input_StyledToggle_m7uBBu"), {
    "displayName": "StyledToggle"
});
const AttrsBase = /*YAK Extracted CSS:
.input_AttrsBase_m7uBBu {
  color: purple;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ (__yak.__yak_button.attrs({
    type: "button"
}))("input_AttrsBase_m7uBBu"), {
    "displayName": "AttrsBase"
});
const StyledAttrs = /*YAK Extracted CSS:
.input_StyledAttrs_m7uBBu {
  margin: 2px;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ (styled(AttrsBase))("input_StyledAttrs_m7uBBu"), {
    "displayName": "StyledAttrs"
});
// native elements keep dropping every $prop
const Native = /*YAK Extracted CSS:
.input_Native_m7uBBu {
  color: orange;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_Native_m7uBBu"), {
    "displayName": "Native"
});
// imported target: unknown whether it is a yak component, so usages with
// $props keep the runtime wrapper while usages without them still fold
const StyledImport = /*YAK Extracted CSS:
.input_StyledImport_m7uBBu {
  color: teal;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ (styled(ImportedCard))("input_StyledImport_m7uBBu"), {
    "displayName": "StyledImport"
});
export const Cases = ()=><>
    <ArrowCard data-x="kept" className={"input_StyledArrowCard_m7uBBu user"}>
      arrow
    </ArrowCard>
    <FunctionCard className="input_StyledFunctionCard_m7uBBu">
      function
    </FunctionCard>
    <AliasArrowCard className="input_StyledAliasArrowCard_m7uBBu">
      alias
    </AliasArrowCard>
    <ToggleBase $on={active} className={"input_StyledToggle_m7uBBu user"}>
      nested yak
    </ToggleBase>
    <AttrsBase $foo="kept" className="input_StyledAttrs_m7uBBu">
      nested yak attrs
    </AttrsBase>
    <div className="input_Native_m7uBBu">
      native
    </div>
    <StyledImport $on={active}>
      unknown import with $prop
    </StyledImport>
    <ImportedCard className="input_StyledImport_m7uBBu">
      unknown import without $prop
    </ImportedCard>
  </>;
