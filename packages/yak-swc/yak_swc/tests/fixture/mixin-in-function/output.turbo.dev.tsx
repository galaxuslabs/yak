import { css, styled, __yak_mergeCssProp } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "data:text/css;base64,LmlucHV0X0lubGluZV9tN3VCQnUgewogIGNvbG9yOiByZWQ7Cn0KLmlucHV0X0lubGluZV9fYWN0aXZlX203dUJCdSB7CiAgb3V0bGluZTogMXB4IHNvbGlkOwp9";
// error: a mixin that a component declares
const Card = ({ active }: {
    active: boolean;
})=>{
    const highlight = /*#__PURE__*/ css();
    return <div {...__yak_mergeCssProp(/*#__PURE__*/ css(()=>active && highlight, "input_Card_m7uBBu"))}/>;
};
// error: the mixin is declared after the function that uses it
const Late = ({ active }: {
    active: boolean;
})=>{
    const render = ()=><div {...__yak_mergeCssProp(/*#__PURE__*/ css(()=>active && highlight, "input_render_m7uBBu"))}/>;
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
    return /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_yak_m7uBBu", ({ $padded })=>$padded && padded), {
        "displayName": "yak"
    });
}
// allowed: a mixin at the top level
const outlined = /*#__PURE__*/ css();
// allowed: a css prop inside a component
const Inline = ({ active }: {
    active: boolean;
})=><div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.input_Inline_m7uBBu {
  color: red;
}
.input_Inline__active_m7uBBu {
  outline: 1px solid;
}
*/ /*#__PURE__*/ css(()=>active && /*#__PURE__*/ css("input_Inline__active_m7uBBu"), "input_Inline_m7uBBu"))}/>;
