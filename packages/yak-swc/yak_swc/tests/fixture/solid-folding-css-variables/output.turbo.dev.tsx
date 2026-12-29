// For @yak/solid, a usage of a component with CSS variables folds into the
// plain element. The CSS variables go into the `style` attribute as an object
// literal, which Solid compiles to one update per variable.
import { styled, css, __yak_mergeCssProp, __yak_cssValue } from "@yak/solid/internal";
import * as __yak from "@yak/solid/internal";
import "data:text/css;base64,LmlucHV0X0RvdF9tN3VCQnUgewogIGxlZnQ6IHZhcigtLWlucHV0X0RvdF9fbGVmdF9tN3VCQnUpOwp9LmlucHV0X0NvbG9yX203dUJCdSB7CiAgY29sb3I6IHZhcigtLWlucHV0X0NvbG9yX19jb2xvcl9tN3VCQnUpOwogIHdpZHRoOiB2YXIoLS1pbnB1dF9Db2xvcl9fd2lkdGhfbTd1QkJ1KTsKfS5pbnB1dF9Cb3hfX1wkb25fbTd1QkJ1IHsKICBsZWZ0OiB2YXIoLS1pbnB1dF9Cb3hfX2xlZnRfbTd1QkJ1KTsKfS5pbnB1dF9CcmFuY2hlc19fXCRvbl9tN3VCQnUgewogIGxlZnQ6IHZhcigtLWlucHV0X0JyYW5jaGVzX19sZWZ0X203dUJCdSk7Cn0KLmlucHV0X0JyYW5jaGVzX19ub3RfXCRvbl9tN3VCQnUgewogIHJpZ2h0OiB2YXIoLS1pbnB1dF9CcmFuY2hlc19fcmlnaHRfbTd1QkJ1KTsKfS5pbnB1dF9Ud2ljZV9tN3VCQnUgewogIGxlZnQ6IHZhcigtLWlucHV0X1R3aWNlX19sZWZ0X203dUJCdSk7CiAgdG9wOiB2YXIoLS1pbnB1dF9Ud2ljZV9fbGVmdF9tN3VCQnUpOwp9LmlucHV0X0NoZWNrZWRfX19tN3VCQnUgewogIGxlZnQ6IHZhcigtLWlucHV0X0NoZWNrZWRfX2xlZnRfbTd1QkJ1KTsKfS5pbnB1dF9UaGVtZWRfbTd1QkJ1IHsKICBsZWZ0OiB2YXIoLS1pbnB1dF9UaGVtZWRfX2xlZnRfbTd1QkJ1KTsKfS5pbnB1dF9TaXplZF9tN3VCQnUgewogIGxlZnQ6IHZhcigtLWlucHV0X1NpemVkX19sZWZ0X203dUJCdSk7Cn0uaW5wdXRfQ3NzUHJvcF9tN3VCQnUgewogIGNvbG9yOiByZWQ7Cn0uaW5wdXRfQ3NzUHJvcF9tN3VCQnUtMDEgewogIGNvbG9yOiByZWQ7Cn0KLmlucHV0X0Nzc1Byb3BfX19tN3VCQnUgewogIGNvbG9yOiBibHVlOwp9LmlucHV0X0Nzc1Byb3BfbTd1QkJ1LTAyIHsKICBsZWZ0OiB2YXIoLS1pbnB1dF9Dc3NQcm9wX19sZWZ0X203dUJCdSk7Cn0uaW5wdXRfQ3NzUHJvcF9tN3VCQnUtMDMgewogIGNvbG9yOiB2YXIoLS1pbnB1dF9Dc3NQcm9wX19jb2xvcl9tN3VCQnUpOwp9LmlucHV0X0Nzc1Byb3BfX19tN3VCQnUtMDEgewogIGxlZnQ6IHZhcigtLWlucHV0X0Nzc1Byb3BfX2xlZnRfbTd1QkJ1LTAxKTsKfS5pbnB1dF9Dc3NQcm9wX203dUJCdS0wNSB7CiAgbGVmdDogdmFyKC0taW5wdXRfQ3NzUHJvcF9fbGVmdF9tN3VCQnUtMDIpOwp9LmlucHV0X0Nzc1Byb3BfbTd1QkJ1LTA2IHsKICBsZWZ0OiB2YXIoLS1pbnB1dF9Dc3NQcm9wX19sZWZ0X203dUJCdS0wMyk7Cn0uaW5wdXRfQ3NzUHJvcF9tN3VCQnUtMDcgewogIGxlZnQ6IHZhcigtLWlucHV0X0Nzc1Byb3BfX2xlZnRfbTd1QkJ1LTA0KTsKfS5pbnB1dF9Dc3NQcm9wX203dUJCdS0wOCB7CiAgbGVmdDogdmFyKC0taW5wdXRfQ3NzUHJvcF9fbGVmdF9tN3VCQnUtMDUpOwp9";
declare const x: () => number;
declare const on: () => boolean;
declare const color: string;
declare const userStyle: Record<string, string>;
const Dot = /*YAK Extracted CSS:
.input_Dot_m7uBBu {
  left: var(--input_Dot__left_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $x }, style)=>"input_Dot_m7uBBu" + (style["--input_Dot__left_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "")), {
    "displayName": "Dot"
});
export const Values = ()=><section>
    { /* a call that the style reads one time is written at its read */ }
    <div class="input_Dot_m7uBBu" style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}/>
    { /* a value without a call */ }
    <div class="input_Dot_m7uBBu" style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(4, "px")
    }}/>
    { /* no value: the helper gets `undefined`, like in the runtime */ }
    <div class="input_Dot_m7uBBu" style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(void 0, "px")
    }}/>
    { /* other attributes and children stay */ }
    <div id="dot" class="input_Dot_m7uBBu" style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}>
      text
    </div>
    { /* a user class merges with the class name */ }
    <div class={"input_Dot_m7uBBu user"} style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}/>
  </section>;
const Color = /*YAK Extracted CSS:
.input_Color_m7uBBu {
  color: var(--input_Color__color_m7uBBu);
  width: var(--input_Color__width_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_span(2, ({ $color, $width }, style)=>"input_Color_m7uBBu" + (style["--input_Color__color_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($color, ""), style["--input_Color__width_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($width, "px"), "")), {
    "displayName": "Color"
});
export const TwoVariables = ()=><span class="input_Color_m7uBBu" style={{
        "--input_Color__color_m7uBBu": /*#__PURE__*/ __yak_cssValue(color, ""),
        "--input_Color__width_m7uBBu": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}/>;
// a CSS variable inside a condition keeps the condition
const Box = /*YAK Extracted CSS:
.input_Box__\$on_m7uBBu {
  left: var(--input_Box__left_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $on, $x }, style)=>"input_Box_m7uBBu" + ($on ? " input_Box__$on_m7uBBu" + (style["--input_Box__left_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "") : "")), {
    "displayName": "Box"
});
export const Conditions = ()=><section>
    { /* values without a call are written at each read */ }
    <div class={"input_Box_m7uBBu" + (true ? " input_Box__$on_m7uBBu" : "")} style={{
        "--input_Box__left_m7uBBu": true ? /*#__PURE__*/ __yak_cssValue(4, "px") : void 0
    }}/>
    { /* a call that is read two times or in a condition becomes an argument */ }
    <div class={((__yak_$on)=>"input_Box_m7uBBu" + (__yak_$on ? " input_Box__$on_m7uBBu" : ""))(on())} style={((__yak_$on, __yak_$x)=>({
            "--input_Box__left_m7uBBu": __yak_$on ? /*#__PURE__*/ __yak_cssValue(__yak_$x, "px") : void 0
        }))(on(), x())}/>
  </section>;
// both branches set a CSS variable
const Branches = /*YAK Extracted CSS:
.input_Branches__\$on_m7uBBu {
  left: var(--input_Branches__left_m7uBBu);
}
.input_Branches__not_\$on_m7uBBu {
  right: var(--input_Branches__right_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $on, $x }, style)=>"input_Branches_m7uBBu" + ($on ? " input_Branches__$on_m7uBBu" + (style["--input_Branches__left_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "") : " input_Branches__not_$on_m7uBBu" + (style["--input_Branches__right_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($x, "px"), ""))), {
    "displayName": "Branches"
});
export const BothBranches = ()=><div class={((__yak_$on)=>"input_Branches_m7uBBu" + (__yak_$on ? " input_Branches__$on_m7uBBu" : " input_Branches__not_$on_m7uBBu"))(on())} style={((__yak_$on)=>({
            "--input_Branches__left_m7uBBu": __yak_$on ? /*#__PURE__*/ __yak_cssValue(4, "px") : void 0,
            "--input_Branches__right_m7uBBu": !__yak_$on ? /*#__PURE__*/ __yak_cssValue(4, "px") : void 0
        }))(on())}/>;
// a value that the fold function reads two times
const Twice = /*YAK Extracted CSS:
.input_Twice_m7uBBu {
  left: var(--input_Twice__left_m7uBBu);
  top: var(--input_Twice__left_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $x }, style)=>"input_Twice_m7uBBu" + (style["--input_Twice__left_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "")), {
    "displayName": "Twice"
});
export const ReadTwice = ()=><section>
    <div class="input_Twice_m7uBBu" style={{
        "--input_Twice__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(4, "px")
    }}/>
    <div class="input_Twice_m7uBBu" style={{
        "--input_Twice__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}/>
  </section>;
export const UserStyle = ()=><section>
    { /* the keys of a style object literal come first */ }
    <div style={{
        color: "red",
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }} class="input_Dot_m7uBBu"/>
    <div style={{
        color,
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }} class="input_Dot_m7uBBu"/>
    { /* an empty style object */ }
    <div style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }} class="input_Dot_m7uBBu"/>
  </section>;
export const KeepsRuntimeComponent = ()=><section>
    { /* a style string */ }
    <Dot style="color: red" $x={x()}/>
    { /* a style that is no object literal */ }
    <Dot style={userStyle} $x={x()}/>
    { /* a style object with a spread */ }
    <Dot style={{
        ...userStyle
    }} $x={x()}/>
    { /* a spread of props */ }
    <Dot {...userStyle} $x={x()}/>
    { /* the condition of the component has a call. The class name and each
        CSS variable would run it */ }
    <Checked $x={x()}/>
  </section>;
declare const isBig: (x?: number) => boolean;
const Checked = /*YAK Extracted CSS:
.input_Checked___m7uBBu {
  left: var(--input_Checked__left_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $x }, style)=>"input_Checked_m7uBBu" + (isBig($x) ? " input_Checked___m7uBBu" + (style["--input_Checked__left_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "") : "")), {
    "displayName": "Checked"
});
// a read of the theme keeps the runtime component
const Themed = /*YAK Extracted CSS:
.input_Themed_m7uBBu {
  left: var(--input_Themed__left_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(3, ({}, style, theme)=>"input_Themed_m7uBBu" + (style["--input_Themed__left_m7uBBu"] = /*#__PURE__*/ __yak_cssValue(theme.left, "px"), "")), {
    "displayName": "Themed"
});
export const KeepsThemed = ()=><Themed/>;
// a prop that stays on the element and is a call
const Sized = /*YAK Extracted CSS:
.input_Sized_m7uBBu {
  left: var(--input_Sized__left_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ width }, style)=>"input_Sized_m7uBBu" + (style["--input_Sized__left_m7uBBu"] = /*#__PURE__*/ __yak_cssValue(width, "px"), "")), {
    "displayName": "Sized"
});
export const NativeProp = ()=><section>
    <div width={4} class="input_Sized_m7uBBu" style={{
        "--input_Sized__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(4, "px")
    }}/>
    <Sized width={x()}/>
  </section>;
// The css prop. Its CSS variables go into the `style` attribute as well
export const CssProp = ()=><section>
    { /* no CSS variable: folds into the class */ }
    <div class={/*YAK Extracted CSS:
.input_CssProp_m7uBBu {
  color: red;
}
*/ "input_CssProp_m7uBBu"}/>
    { /* a condition without a CSS variable: folds into the class */ }
    <div class={/*YAK Extracted CSS:
.input_CssProp_m7uBBu-01 {
  color: red;
}
.input_CssProp___m7uBBu {
  color: blue;
}
*/ "input_CssProp_m7uBBu-01" + (on() ? " input_CssProp___m7uBBu" : "")}/>
    { /* a CSS variable */ }
    <div class={/*YAK Extracted CSS:
.input_CssProp_m7uBBu-02 {
  left: var(--input_CssProp__left_m7uBBu);
}
*/ "input_CssProp_m7uBBu-02"} style={{
        "--input_CssProp__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}/>
    { /* a CSS variable without a unit */ }
    <div class={/*YAK Extracted CSS:
.input_CssProp_m7uBBu-03 {
  color: var(--input_CssProp__color_m7uBBu);
}
*/ "input_CssProp_m7uBBu-03"} style={{
        "--input_CssProp__color_m7uBBu": /*#__PURE__*/ __yak_cssValue(color, "")
    }}/>
    { /* a CSS variable inside a condition */ }
    <div class={/*YAK Extracted CSS:
.input_CssProp___m7uBBu-01 {
  left: var(--input_CssProp__left_m7uBBu-01);
}
*/ "input_CssProp_m7uBBu-04" + (on() ? " input_CssProp___m7uBBu-01" : "")} style={{
        "--input_CssProp__left_m7uBBu-01": on() ? /*#__PURE__*/ __yak_cssValue(x(), "px") : void 0
    }}/>
    { /* a CSS variable next to a class */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.input_CssProp_m7uBBu-05 {
  left: var(--input_CssProp__left_m7uBBu-02);
}
*/ /*#__PURE__*/ css({
        "--input_CssProp__left_m7uBBu-02": /*#__PURE__*/ __yak_cssValue(()=>x(), "px")
    }, "input_CssProp_m7uBBu-05"), {
        class: "user"
    })}/>
    { /* a CSS variable next to a style object literal */ }
    <div style={{
        color: "red",
        "--input_CssProp__left_m7uBBu-03": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }} class={/*YAK Extracted CSS:
.input_CssProp_m7uBBu-06 {
  left: var(--input_CssProp__left_m7uBBu-03);
}
*/ "input_CssProp_m7uBBu-06"}/>
    { /* a CSS variable next to a style that is no object literal */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.input_CssProp_m7uBBu-07 {
  left: var(--input_CssProp__left_m7uBBu-04);
}
*/ /*#__PURE__*/ css({
        "--input_CssProp__left_m7uBBu-04": /*#__PURE__*/ __yak_cssValue(()=>x(), "px")
    }, "input_CssProp_m7uBBu-07"), {
        style: userStyle
    })}/>
    { /* a CSS variable next to a spread of props */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.input_CssProp_m7uBBu-08 {
  left: var(--input_CssProp__left_m7uBBu-05);
}
*/ /*#__PURE__*/ css({
        "--input_CssProp__left_m7uBBu-05": /*#__PURE__*/ __yak_cssValue(()=>x(), "px")
    }, "input_CssProp_m7uBBu-08"), userStyle)}/>
  </section>;
