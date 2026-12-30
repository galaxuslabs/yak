import { css, styled } from "@yak/react";
import { ImportedCard } from "./imported-card";

const active = true;

// ordinary same-file components: the fold drops $props like the runtime does
const ArrowCard = (props: any) => <div {...props} />;
const StyledArrowCard = styled(ArrowCard)`
  color: red;
`;
const FunctionCard = function (props: any) {
  return <div {...props} />;
};
const StyledFunctionCard = styled(FunctionCard)`
  color: blue;
`;
const AliasArrowCard = ArrowCard;
const StyledAliasArrowCard = styled(AliasArrowCard)`
  color: navy;
`;

// nested yak components: the fold keeps $props for their own class names
const ToggleBase = styled.button<{ $on?: boolean }>`
  ${({ $on }) =>
    $on &&
    css`
      color: green;
    `}
`;
const StyledToggle = styled(ToggleBase)`
  padding: 4px;
`;
const AttrsBase = styled.button.attrs({ type: "button" })`
  color: purple;
`;
const StyledAttrs = styled(AttrsBase)`
  margin: 2px;
`;

// native elements keep dropping every $prop
const Native = styled.div`
  color: orange;
`;

// imported target: unknown whether it is a yak component, so usages with
// $props keep the runtime wrapper while usages without them still fold
const StyledImport = styled(ImportedCard)`
  color: teal;
`;

export const Cases = () => (
  <>
    <StyledArrowCard $x={1} data-x="kept" className="user">
      arrow
    </StyledArrowCard>
    <StyledFunctionCard $x={1} $bare>
      function
    </StyledFunctionCard>
    <StyledAliasArrowCard $x={1}>
      alias
    </StyledAliasArrowCard>
    <StyledToggle $on={active} className="user">
      nested yak
    </StyledToggle>
    <StyledAttrs $foo="kept">
      nested yak attrs
    </StyledAttrs>
    <Native $x={1}>
      native
    </Native>
    <StyledImport $on={active}>
      unknown import with $prop
    </StyledImport>
    <StyledImport>
      unknown import without $prop
    </StyledImport>
  </>
);
