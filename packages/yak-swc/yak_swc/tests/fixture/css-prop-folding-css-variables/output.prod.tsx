// A css prop with a dynamic value folds into `className` and `style`. React
// evaluates each attribute one time, in source order, so the fold keeps the
// merge call where it would change that.
import { css, __yak_mergeCssProp, __yak_cssValue } from "@yak/react/internal";
import "./input.yak.css!=!./input?./input.yak.css";
declare const x: number;
declare const on: boolean;
declare const color: string;
declare const f: () => number;
declare const g: () => boolean;
declare const userStyle: Record<string, string>;
export const Folds = ()=><section>
    { /* a CSS variable with a unit */ }
    <div className={/*YAK Extracted CSS:
.ym7uBBu {
  left: var(--ym7uBBu1);
}
*/ "ym7uBBu"} style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x, "px")
    }}/>
    { /* a CSS variable without a unit becomes text */ }
    <div className={/*YAK Extracted CSS:
.ym7uBBu2 {
  color: var(--ym7uBBu3);
}
*/ "ym7uBBu2"} style={{
        "--ym7uBBu3": `${color}`
    }}/>
    { /* a negative value */ }
    <div className={/*YAK Extracted CSS:
.ym7uBBu4 {
  left: var(--ym7uBBu5);
}
*/ "ym7uBBu4"} style={{
        "--ym7uBBu5": /*#__PURE__*/ __yak_cssValue(x, "px", true)
    }}/>
    { /* a call runs one time, at the place of the css prop */ }
    <div id="a" className={/*YAK Extracted CSS:
.ym7uBBu6 {
  left: var(--ym7uBBu7);
}
*/ "ym7uBBu6"} style={{
        "--ym7uBBu7": /*#__PURE__*/ __yak_cssValue(f(), "px")
    }} title="b"/>
    { /* a CSS variable inside a condition keeps the condition */ }
    <div className={/*YAK Extracted CSS:
.ym7uBBu8 {
  color: red;
}
.ym7uBBu9 {
  left: var(--ym7uBBuA);
}
*/ "ym7uBBu8" + (on ? " ym7uBBu9" : "")} style={{
        "--ym7uBBuA": on ? /*#__PURE__*/ __yak_cssValue(x, "px") : void 0
    }}/>
    { /* both branches set a CSS variable */ }
    <div className={/*YAK Extracted CSS:
.ym7uBBuC {
  left: var(--ym7uBBuD);
}
.ym7uBBuE {
  right: var(--ym7uBBuF);
}
*/ "ym7uBBuB" + (on ? " ym7uBBuC" : " ym7uBBuE")} style={{
        "--ym7uBBuD": on ? /*#__PURE__*/ __yak_cssValue(x, "px") : void 0,
        "--ym7uBBuF": !on ? /*#__PURE__*/ __yak_cssValue(x, "px") : void 0
    }}/>
    { /* a ternary of two css values */ }
    <div className={on ? /*YAK Extracted CSS:
.ym7uBBuG {
  left: var(--ym7uBBuH);
}
*/ "ym7uBBuG" : /*YAK Extracted CSS:
.ym7uBBuI {
  color: red;
}
*/ "ym7uBBuI"} style={{
        "--ym7uBBuH": on ? /*#__PURE__*/ __yak_cssValue(x, "px") : void 0
    }}/>
    { /* the keys of a style object literal come first */ }
    <div style={{
        color: "red",
        "--ym7uBBuK": /*#__PURE__*/ __yak_cssValue(x, "px")
    }} className={/*YAK Extracted CSS:
.ym7uBBuJ {
  left: var(--ym7uBBuK);
}
*/ "ym7uBBuJ"}/>
  </section>;
export const KeepsMergeCall = ()=><section>
    { /* the condition of a CSS variable is a call */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.ym7uBBuM {
  left: var(--ym7uBBuN);
}
*/ /*#__PURE__*/ css(()=>g() && /*#__PURE__*/ css("ym7uBBuM", {
            "--ym7uBBuN": /*#__PURE__*/ __yak_cssValue(()=>x, "px")
        }), "ym7uBBuL"))}/>
    { /* a value with a call next to a style attribute */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.ym7uBBuO {
  left: var(--ym7uBBuP);
}
*/ /*#__PURE__*/ css({
        "--ym7uBBuP": /*#__PURE__*/ __yak_cssValue(()=>f(), "px")
    }, "ym7uBBuO"), {
        style: {
            color: "red"
        }
    })}/>
    { /* a style that is no object literal */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.ym7uBBuQ {
  left: var(--ym7uBBuR);
}
*/ /*#__PURE__*/ css({
        "--ym7uBBuR": /*#__PURE__*/ __yak_cssValue(()=>x, "px")
    }, "ym7uBBuQ"), {
        style: userStyle
    })}/>
    { /* a style object with a spread */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.ym7uBBuS {
  left: var(--ym7uBBuT);
}
*/ /*#__PURE__*/ css({
        "--ym7uBBuT": /*#__PURE__*/ __yak_cssValue(()=>x, "px")
    }, "ym7uBBuS"), {
        style: {
            ...userStyle
        }
    })}/>
    { /* a className */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.ym7uBBuU {
  left: var(--ym7uBBuV);
}
*/ /*#__PURE__*/ css({
        "--ym7uBBuV": /*#__PURE__*/ __yak_cssValue(()=>x, "px")
    }, "ym7uBBuU"), {
        className: "user"
    })}/>
    { /* a spread of props */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.ym7uBBuW {
  left: var(--ym7uBBuX);
}
*/ /*#__PURE__*/ css({
        "--ym7uBBuX": /*#__PURE__*/ __yak_cssValue(()=>x, "px")
    }, "ym7uBBuW"), userStyle)}/>
  </section>;
