import { css, styled, __yak_mergeCssProp } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
// a mixin that a component declares
const Card = ({ active }: {
    active: boolean;
})=>{
    const highlight = /*#__PURE__*/ css();
    return <div {...__yak_mergeCssProp(/*#__PURE__*/ css(()=>active && highlight, "ym7uBBu1"))}/>;
};
// the mixin is declared after the function that uses it
const Late = ({ active }: {
    active: boolean;
})=>{
    const render = ()=><div {...__yak_mergeCssProp(/*#__PURE__*/ css(()=>active && highlight, "ym7uBBu2"))}/>;
    const highlight = /*#__PURE__*/ css();
    return render();
};
// a function that returns a mixin
const getStyles = ()=>{
    return /*#__PURE__*/ css();
};
// a mixin for a styled component that a function creates
function createBox() {
    const padded = /*#__PURE__*/ css();
    return /*#__PURE__*/ __yak.__yak_div("ym7uBBu6", ({ $padded })=>$padded && padded);
}
