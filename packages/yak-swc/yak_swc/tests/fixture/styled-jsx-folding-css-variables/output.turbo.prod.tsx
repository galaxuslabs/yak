// A usage of a component with CSS variables folds into the plain element. The
// CSS variables go into the `style` attribute. React evaluates each attribute
// one time, in source order, so a value with a call takes the element-wrap.
import { styled, css, __yak_cssValue } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "data:text/css;base64,LnltN3VCQnUgewogIGxlZnQ6IHZhcigtLXltN3VCQnUxKTsKfS55bTd1QkJ1MiB7CiAgY29sb3I6IHZhcigtLXltN3VCQnUzKTsKICB3aWR0aDogdmFyKC0teW03dUJCdTQpOwp9LnltN3VCQnU2IHsKICBsZWZ0OiB2YXIoLS15bTd1QkJ1Nyk7Cn0ueW03dUJCdTkgewogIGxlZnQ6IHZhcigtLXltN3VCQnVBKTsKfS55bTd1QkJ1QiB7CiAgbGVmdDogdmFyKC0teW03dUJCdUMpOwp9";
declare const x: number;
declare const on: boolean;
declare const color: string;
declare const f: () => number;
declare const g: () => boolean;
declare const userStyle: Record<string, string>;
const Dot = /*YAK Extracted CSS:
.ym7uBBu {
  left: var(--ym7uBBu1);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $x }, style)=>"ym7uBBu" + (style["--ym7uBBu1"] = /*#__PURE__*/ __yak_cssValue($x, "px"), ""));
export const Values = ()=><section>
    { /* a value without a call is written at its read */ }
    <div className="ym7uBBu" style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x, "px")
    }}/>
    <div className="ym7uBBu" style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(4, "px")
    }}/>
    { /* no value: the helper gets `undefined`, like in the runtime */ }
    <div className="ym7uBBu" style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(void 0, "px")
    }}/>
    { /* other attributes and children stay */ }
    <div id="dot" className="ym7uBBu" style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x, "px")
    }}>
      text
    </div>
    { /* a user className merges with the class name */ }
    <div className={"ym7uBBu user"} style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x, "px")
    }}/>
    { /* a call takes the element-wrap, so it runs one time */ }
    {((__yak_$x)=><div className="ym7uBBu" style={{
            "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(__yak_$x, "px")
        }}/>)(f())}
    { /* the element-wrap keeps the order of the calls */ }
    {((__yak_id, __yak_$x, __yak_title)=><div id={__yak_id} title={__yak_title} className="ym7uBBu" style={{
            "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(__yak_$x, "px")
        }}/>)(String(g()), f(), String(f()))}
  </section>;
const Color = /*YAK Extracted CSS:
.ym7uBBu2 {
  color: var(--ym7uBBu3);
  width: var(--ym7uBBu4);
}
*/ /*#__PURE__*/ __yak.__yak_span(2, ({ $color, $width }, style)=>"ym7uBBu2" + (style["--ym7uBBu3"] = `${$color}`, style["--ym7uBBu4"] = /*#__PURE__*/ __yak_cssValue($width, "px"), ""));
export const TwoVariables = ()=><span className="ym7uBBu2" style={{
        "--ym7uBBu3": `${color}`,
        "--ym7uBBu4": /*#__PURE__*/ __yak_cssValue(x, "px")
    }}/>;
// a CSS variable inside a condition keeps the condition
const Box = /*YAK Extracted CSS:
.ym7uBBu6 {
  left: var(--ym7uBBu7);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $on, $x }, style)=>"ym7uBBu5" + ($on ? " ym7uBBu6" + (style["--ym7uBBu7"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "") : ""));
export const Conditions = ()=><section>
    <div className={"ym7uBBu5" + (true ? " ym7uBBu6" : "")} style={{
        "--ym7uBBu7": true ? /*#__PURE__*/ __yak_cssValue(4, "px") : void 0
    }}/>
    <div className={"ym7uBBu5" + (on ? " ym7uBBu6" : "")} style={{
        "--ym7uBBu7": on ? /*#__PURE__*/ __yak_cssValue(x, "px") : void 0
    }}/>
    { /* a call that the class name and the style read takes the element-wrap */ }
    {((__yak_$on)=><div className={"ym7uBBu5" + (__yak_$on ? " ym7uBBu6" : "")} style={{
            "--ym7uBBu7": __yak_$on ? /*#__PURE__*/ __yak_cssValue(void 0, "px") : void 0
        }}/>)(g())}
    {((__yak_$on, __yak_$x)=><div className={"ym7uBBu5" + (__yak_$on ? " ym7uBBu6" : "")} style={{
            "--ym7uBBu7": __yak_$on ? /*#__PURE__*/ __yak_cssValue(__yak_$x, "px") : void 0
        }}/>)(g(), f())}
  </section>;
export const UserStyle = ()=><section>
    { /* the keys of a style object literal come first */ }
    <div style={{
        color: "red",
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x, "px")
    }} className="ym7uBBu"/>
    <div style={{
        color,
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x, "px")
    }} className="ym7uBBu"/>
    {((__yak_$x)=><div style={{
            color: "red",
            "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(__yak_$x, "px")
        }} className="ym7uBBu"/>)(f())}
    { /* a call in the style object stays at its place */ }
    <div style={{
        width: f(),
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x, "px")
    }} className="ym7uBBu"/>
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
.ym7uBBu9 {
  left: var(--ym7uBBuA);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $x }, style)=>"ym7uBBu8" + (isBig($x) ? " ym7uBBu9" + (style["--ym7uBBuA"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "") : ""));
// a read of the theme keeps the runtime component
const Themed = /*YAK Extracted CSS:
.ym7uBBuB {
  left: var(--ym7uBBuC);
}
*/ /*#__PURE__*/ __yak.__yak_div(3, ({}, style, theme)=>"ym7uBBuB" + (style["--ym7uBBuC"] = /*#__PURE__*/ __yak_cssValue(theme.left, "px"), ""));
export const KeepsThemed = ()=><Themed/>;
