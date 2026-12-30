import { css, styled } from "@yak/react/internal";
import { ImportedCard } from "./imported-card";
import * as __yak from "@yak/react/internal";
import "data:text/css;base64,LnltN3VCQnUgewogIGNvbG9yOiByZWQ7Cn0ueW03dUJCdTEgewogIGNvbG9yOiBibHVlOwp9LnltN3VCQnUyIHsKICBjb2xvcjogbmF2eTsKfS55bTd1QkJ1NCB7CiAgY29sb3I6IGdyZWVuOwp9LnltN3VCQnU1IHsKICBwYWRkaW5nOiA0cHg7Cn0ueW03dUJCdTYgewogIGNvbG9yOiBwdXJwbGU7Cn0ueW03dUJCdTcgewogIG1hcmdpbjogMnB4Owp9LnltN3VCQnU4IHsKICBjb2xvcjogb3JhbmdlOwp9LnltN3VCQnU5IHsKICBjb2xvcjogdGVhbDsKfQ==";
const active = true;
// ordinary same-file components: the fold drops $props like the runtime does
const ArrowCard = (props: any)=><div {...props}/>;
const StyledArrowCard = /*YAK Extracted CSS:
.ym7uBBu {
  color: red;
}
*/ /*#__PURE__*/ (styled(ArrowCard))("ym7uBBu");
const FunctionCard = function(props: any) {
    return <div {...props}/>;
};
const StyledFunctionCard = /*YAK Extracted CSS:
.ym7uBBu1 {
  color: blue;
}
*/ /*#__PURE__*/ (styled(FunctionCard))("ym7uBBu1");
const AliasArrowCard = ArrowCard;
const StyledAliasArrowCard = /*YAK Extracted CSS:
.ym7uBBu2 {
  color: navy;
}
*/ /*#__PURE__*/ (styled(AliasArrowCard))("ym7uBBu2");
// nested yak components: the fold keeps $props for their own class names
const ToggleBase = /*YAK Extracted CSS:
.ym7uBBu4 {
  color: green;
}
*/ /*#__PURE__*/ __yak.__yak_button(0, ({ $on })=>"ym7uBBu3" + ($on ? " ym7uBBu4" : ""));
const StyledToggle = /*YAK Extracted CSS:
.ym7uBBu5 {
  padding: 4px;
}
*/ /*#__PURE__*/ (styled(ToggleBase))("ym7uBBu5");
const AttrsBase = /*YAK Extracted CSS:
.ym7uBBu6 {
  color: purple;
}
*/ /*#__PURE__*/ (__yak.__yak_button.attrs({
    type: "button"
}))("ym7uBBu6");
const StyledAttrs = /*YAK Extracted CSS:
.ym7uBBu7 {
  margin: 2px;
}
*/ /*#__PURE__*/ (styled(AttrsBase))("ym7uBBu7");
// native elements keep dropping every $prop
const Native = /*YAK Extracted CSS:
.ym7uBBu8 {
  color: orange;
}
*/ /*#__PURE__*/ __yak.__yak_div("ym7uBBu8");
// imported target: unknown whether it is a yak component, so usages with
// $props keep the runtime wrapper while usages without them still fold
const StyledImport = /*YAK Extracted CSS:
.ym7uBBu9 {
  color: teal;
}
*/ /*#__PURE__*/ (styled(ImportedCard))("ym7uBBu9");
export const Cases = ()=><>
    <ArrowCard data-x="kept" className={"ym7uBBu user"}>
      arrow
    </ArrowCard>
    <FunctionCard className="ym7uBBu1">
      function
    </FunctionCard>
    <AliasArrowCard className="ym7uBBu2">
      alias
    </AliasArrowCard>
    <ToggleBase $on={active} className={"ym7uBBu5 user"}>
      nested yak
    </ToggleBase>
    <AttrsBase $foo="kept" className="ym7uBBu7">
      nested yak attrs
    </AttrsBase>
    <div className="ym7uBBu8">
      native
    </div>
    <StyledImport $on={active}>
      unknown import with $prop
    </StyledImport>
    <ImportedCard className="ym7uBBu9">
      unknown import without $prop
    </ImportedCard>
  </>;
