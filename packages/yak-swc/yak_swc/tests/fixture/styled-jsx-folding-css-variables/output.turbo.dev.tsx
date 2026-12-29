// A usage of a component with CSS variables folds into the plain element. The
// CSS variables go into the `style` attribute. React evaluates each attribute
// one time, in source order, so a value with a call takes the element-wrap.
import { styled, css, __yak_cssValue } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "data:text/css;base64,LmlucHV0X0RvdF9tN3VCQnUgewogIGxlZnQ6IHZhcigtLWlucHV0X0RvdF9fbGVmdF9tN3VCQnUpOwp9LmlucHV0X0NvbG9yX203dUJCdSB7CiAgY29sb3I6IHZhcigtLWlucHV0X0NvbG9yX19jb2xvcl9tN3VCQnUpOwogIHdpZHRoOiB2YXIoLS1pbnB1dF9Db2xvcl9fd2lkdGhfbTd1QkJ1KTsKfS5pbnB1dF9Cb3hfX1wkb25fbTd1QkJ1IHsKICBsZWZ0OiB2YXIoLS1pbnB1dF9Cb3hfX2xlZnRfbTd1QkJ1KTsKfS5pbnB1dF9DaGVja2VkX19fbTd1QkJ1IHsKICBsZWZ0OiB2YXIoLS1pbnB1dF9DaGVja2VkX19sZWZ0X203dUJCdSk7Cn0uaW5wdXRfVGhlbWVkX203dUJCdSB7CiAgbGVmdDogdmFyKC0taW5wdXRfVGhlbWVkX19sZWZ0X203dUJCdSk7Cn0=";
declare const x: number;
declare const on: boolean;
declare const color: string;
declare const f: () => number;
declare const g: () => boolean;
declare const userStyle: Record<string, string>;
const Dot = /*YAK Extracted CSS:
.input_Dot_m7uBBu {
  left: var(--input_Dot__left_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div(2, ({ $x }, style)=>"input_Dot_m7uBBu" + (style["--input_Dot__left_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "")), {
    "displayName": "Dot"
});
export const Values = ()=><section>
    { /* a value without a call is written at its read */ }
    <div className="input_Dot_m7uBBu" style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x, "px")
    }}/>
    <div className="input_Dot_m7uBBu" style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(4, "px")
    }}/>
    { /* no value: the helper gets `undefined`, like in the runtime */ }
    <div className="input_Dot_m7uBBu" style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(void 0, "px")
    }}/>
    { /* other attributes and children stay */ }
    <div id="dot" className="input_Dot_m7uBBu" style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x, "px")
    }}>
      text
    </div>
    { /* a user className merges with the class name */ }
    <div className={"input_Dot_m7uBBu user"} style={{
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x, "px")
    }}/>
    { /* a call takes the element-wrap, so it runs one time */ }
    {((__yak_$x)=><div className="input_Dot_m7uBBu" style={{
            "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(__yak_$x, "px")
        }}/>)(f())}
    { /* the element-wrap keeps the order of the calls */ }
    {((__yak_id, __yak_$x, __yak_title)=><div id={__yak_id} title={__yak_title} className="input_Dot_m7uBBu" style={{
            "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(__yak_$x, "px")
        }}/>)(String(g()), f(), String(f()))}
  </section>;
const Color = /*YAK Extracted CSS:
.input_Color_m7uBBu {
  color: var(--input_Color__color_m7uBBu);
  width: var(--input_Color__width_m7uBBu);
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_span(2, ({ $color, $width }, style)=>"input_Color_m7uBBu" + (style["--input_Color__color_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($color, ""), style["--input_Color__width_m7uBBu"] = /*#__PURE__*/ __yak_cssValue($width, "px"), "")), {
    "displayName": "Color"
});
export const TwoVariables = ()=><span className="input_Color_m7uBBu" style={{
        "--input_Color__color_m7uBBu": /*#__PURE__*/ __yak_cssValue(color, ""),
        "--input_Color__width_m7uBBu": /*#__PURE__*/ __yak_cssValue(x, "px")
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
    <div className={"input_Box_m7uBBu" + (true ? " input_Box__$on_m7uBBu" : "")} style={{
        "--input_Box__left_m7uBBu": true ? /*#__PURE__*/ __yak_cssValue(4, "px") : void 0
    }}/>
    <div className={"input_Box_m7uBBu" + (on ? " input_Box__$on_m7uBBu" : "")} style={{
        "--input_Box__left_m7uBBu": on ? /*#__PURE__*/ __yak_cssValue(x, "px") : void 0
    }}/>
    { /* a call that the class name and the style read takes the element-wrap */ }
    {((__yak_$on)=><div className={"input_Box_m7uBBu" + (__yak_$on ? " input_Box__$on_m7uBBu" : "")} style={{
            "--input_Box__left_m7uBBu": __yak_$on ? /*#__PURE__*/ __yak_cssValue(void 0, "px") : void 0
        }}/>)(g())}
    {((__yak_$on, __yak_$x)=><div className={"input_Box_m7uBBu" + (__yak_$on ? " input_Box__$on_m7uBBu" : "")} style={{
            "--input_Box__left_m7uBBu": __yak_$on ? /*#__PURE__*/ __yak_cssValue(__yak_$x, "px") : void 0
        }}/>)(g(), f())}
  </section>;
export const UserStyle = ()=><section>
    { /* the keys of a style object literal come first */ }
    <div style={{
        color: "red",
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x, "px")
    }} className="input_Dot_m7uBBu"/>
    <div style={{
        color,
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x, "px")
    }} className="input_Dot_m7uBBu"/>
    {((__yak_$x)=><div style={{
            color: "red",
            "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(__yak_$x, "px")
        }} className="input_Dot_m7uBBu"/>)(f())}
    { /* a call in the style object stays at its place */ }
    <div style={{
        width: f(),
        "--input_Dot__left_m7uBBu": /*#__PURE__*/ __yak_cssValue(x, "px")
    }} className="input_Dot_m7uBBu"/>
  </section>;
export const KeepsRuntimeComponent = ()=><section>
    { /* a style that is no object literal */ }
    <Dot style={userStyle} $x={x}/>
    { /* a style object with a spread */ }
    <Dot style={{
        ...userStyle
    }} $x={x}/>
    { /* a call in the style object next to a value with a call: the
        element-wrap would move the call out of the style object */ }
    <Dot style={{
        width: f()
    }} $x={f()}/>
    { /* a spread of props */ }
    <Dot {...userStyle} $x={x}/>
    { /* the condition of the component has a call. The class name and each
        CSS variable would run it */ }
    <Checked $x={x}/>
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
