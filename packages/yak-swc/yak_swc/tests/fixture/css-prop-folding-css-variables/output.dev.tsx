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
.input_Folds_m7uBBu {
  left: var(--input_Folds__left_m7uBBu);
}
*/ "input_Folds_m7uBBu"} style={{
        "--input_Folds__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x, "px")
    }}/>
    { /* a CSS variable without a unit becomes text */ }
    <div className={/*YAK Extracted CSS:
.input_Folds_m7uBBu-01 {
  color: var(--input_Folds__color_m7uBBu);
}
*/ "input_Folds_m7uBBu-01"} style={{
        "--input_Folds__color_m7uBBu": /*#__PURE__*/ __yak_cssValue(color, "")
    }}/>
    { /* a negative value */ }
    <div className={/*YAK Extracted CSS:
.input_Folds_m7uBBu-02 {
  left: var(--input_Folds__left_m7uBBu-01);
}
*/ "input_Folds_m7uBBu-02"} style={{
        "--input_Folds__left_m7uBBu-01": /*#__PURE__*/ __yak_cssValue(x, "px", true)
    }}/>
    { /* a call runs one time, at the place of the css prop */ }
    <div id="a" className={/*YAK Extracted CSS:
.input_Folds_m7uBBu-03 {
  left: var(--input_Folds__left_m7uBBu-02);
}
*/ "input_Folds_m7uBBu-03"} style={{
        "--input_Folds__left_m7uBBu-02": /*#__PURE__*/ __yak_cssValue(f(), "px")
    }} title="b"/>
    { /* a CSS variable inside a condition keeps the condition */ }
    <div className={/*YAK Extracted CSS:
.input_Folds_m7uBBu-04 {
  color: red;
}
.input_Folds__on_m7uBBu {
  left: var(--input_Folds__left_m7uBBu-03);
}
*/ "input_Folds_m7uBBu-04" + (on ? " input_Folds__on_m7uBBu" : "")} style={{
        "--input_Folds__left_m7uBBu-03": on ? /*#__PURE__*/ __yak_cssValue(x, "px") : void 0
    }}/>
    { /* both branches set a CSS variable */ }
    <div className={/*YAK Extracted CSS:
.input_Folds__on_m7uBBu-01 {
  left: var(--input_Folds__left_m7uBBu-04);
}
.input_Folds__not_on_m7uBBu {
  right: var(--input_Folds__right_m7uBBu);
}
*/ "input_Folds_m7uBBu-05" + (on ? " input_Folds__on_m7uBBu-01" : " input_Folds__not_on_m7uBBu")} style={{
        "--input_Folds__left_m7uBBu-04": on ? /*#__PURE__*/ __yak_cssValue(x, "px") : void 0,
        "--input_Folds__right_m7uBBu": !on ? /*#__PURE__*/ __yak_cssValue(x, "px") : void 0
    }}/>
    { /* a ternary of two css values */ }
    <div className={on ? /*YAK Extracted CSS:
.input_Folds_m7uBBu-06 {
  left: var(--input_Folds__left_m7uBBu-05);
}
*/ "input_Folds_m7uBBu-06" : /*YAK Extracted CSS:
.input_Folds_m7uBBu-07 {
  color: red;
}
*/ "input_Folds_m7uBBu-07"} style={{
        "--input_Folds__left_m7uBBu-05": on ? /*#__PURE__*/ __yak_cssValue(x, "px") : void 0
    }}/>
    { /* the keys of a style object literal come first */ }
    <div style={{
        color: "red",
        "--input_Folds__left_m7uBBu-06": /*#__PURE__*/ __yak_cssValue(x, "px")
    }} className={/*YAK Extracted CSS:
.input_Folds_m7uBBu-08 {
  left: var(--input_Folds__left_m7uBBu-06);
}
*/ "input_Folds_m7uBBu-08"}/>
  </section>;
export const KeepsMergeCall = ()=><section>
    { /* the condition of a CSS variable is a call */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.input_KeepsMergeCall___m7uBBu {
  left: var(--input_KeepsMergeCall__left_m7uBBu);
}
*/ /*#__PURE__*/ css(()=>g() && /*#__PURE__*/ css("input_KeepsMergeCall___m7uBBu", {
            "--input_KeepsMergeCall__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(()=>x, "px")
        }), "input_KeepsMergeCall_m7uBBu"))}/>
    { /* a value with a call next to a style attribute */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.input_KeepsMergeCall_m7uBBu-01 {
  left: var(--input_KeepsMergeCall__left_m7uBBu-01);
}
*/ /*#__PURE__*/ css({
        "--input_KeepsMergeCall__left_m7uBBu-01": /*#__PURE__*/ __yak_cssValue(()=>f(), "px")
    }, "input_KeepsMergeCall_m7uBBu-01"), {
        style: {
            color: "red"
        }
    })}/>
    { /* a style that is no object literal */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.input_KeepsMergeCall_m7uBBu-02 {
  left: var(--input_KeepsMergeCall__left_m7uBBu-02);
}
*/ /*#__PURE__*/ css({
        "--input_KeepsMergeCall__left_m7uBBu-02": /*#__PURE__*/ __yak_cssValue(()=>x, "px")
    }, "input_KeepsMergeCall_m7uBBu-02"), {
        style: userStyle
    })}/>
    { /* a style object with a spread */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.input_KeepsMergeCall_m7uBBu-03 {
  left: var(--input_KeepsMergeCall__left_m7uBBu-03);
}
*/ /*#__PURE__*/ css({
        "--input_KeepsMergeCall__left_m7uBBu-03": /*#__PURE__*/ __yak_cssValue(()=>x, "px")
    }, "input_KeepsMergeCall_m7uBBu-03"), {
        style: {
            ...userStyle
        }
    })}/>
    { /* a className */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.input_KeepsMergeCall_m7uBBu-04 {
  left: var(--input_KeepsMergeCall__left_m7uBBu-04);
}
*/ /*#__PURE__*/ css({
        "--input_KeepsMergeCall__left_m7uBBu-04": /*#__PURE__*/ __yak_cssValue(()=>x, "px")
    }, "input_KeepsMergeCall_m7uBBu-04"), {
        className: "user"
    })}/>
    { /* a spread of props */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.input_KeepsMergeCall_m7uBBu-05 {
  left: var(--input_KeepsMergeCall__left_m7uBBu-05);
}
*/ /*#__PURE__*/ css({
        "--input_KeepsMergeCall__left_m7uBBu-05": /*#__PURE__*/ __yak_cssValue(()=>x, "px")
    }, "input_KeepsMergeCall_m7uBBu-05"), userStyle)}/>
  </section>;
