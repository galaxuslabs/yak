import { css, styled, __yak_mergeCssProp } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "data:text/css;base64,LnltN3VCQnU4IHsKICBjb2xvcjogcmVkOwp9Ci55bTd1QkJ1OSB7CiAgb3V0bGluZTogMXB4IHNvbGlkOwp9";
// error: a mixin that a component declares
const Card = ({ active }: {
    active: boolean;
})=>{
    const highlight = /*#__PURE__*/ css();
    return <div {...__yak_mergeCssProp(/*#__PURE__*/ css(()=>active && highlight, "ym7uBBu1"))}/>;
};
// error: the mixin is declared after the function that uses it
const Late = ({ active }: {
    active: boolean;
})=>{
    const render = ()=><div {...__yak_mergeCssProp(/*#__PURE__*/ css(()=>active && highlight, "ym7uBBu2"))}/>;
    const highlight = /*#__PURE__*/ css();
    return render();
};
// error: a function that returns a mixin
const getStyles = ()=>{
    return /*#__PURE__*/ css();
};
// error: a mixin for a styled component that a function creates
function createBox() {
    const padded = /*#__PURE__*/ css();
    return /*#__PURE__*/ __yak.__yak_div("ym7uBBu6", ({ $padded })=>$padded && padded);
}
// allowed: a mixin at the top level
const outlined = /*#__PURE__*/ css();
// allowed: a css prop inside a component
const Inline = ({ active }: {
    active: boolean;
})=><div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.ym7uBBu8 {
  color: red;
}
.ym7uBBu9 {
  outline: 1px solid;
}
*/ /*#__PURE__*/ css(()=>active && /*#__PURE__*/ css("ym7uBBu9"), "ym7uBBu8"))}/>;
