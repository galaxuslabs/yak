// For @yak/solid, a usage of a component with CSS variables folds into the
// plain element. The CSS variables go into the `style` attribute as an object
// literal, which Solid compiles to one update per variable.
import { styled, css, __yak_mergeCssProp, __yak_cssValue } from "@yak/solid/internal";
import * as __yak from "@yak/solid/internal";
import "data:text/css;base64,LnltN3VCQnUgewogIGxlZnQ6IHZhcigtLXltN3VCQnUxKTsKfS55bTd1QkJ1MiB7CiAgY29sb3I6IHZhcigtLXltN3VCQnUzKTsKICB3aWR0aDogdmFyKC0teW03dUJCdTQpOwp9LnltN3VCQnU2IHsKICBsZWZ0OiB2YXIoLS15bTd1QkJ1Nyk7Cn0ueW03dUJCdTkgewogIGxlZnQ6IHZhcigtLXltN3VCQnVBKTsKfQoueW03dUJCdUIgewogIHJpZ2h0OiB2YXIoLS15bTd1QkJ1Qyk7Cn0ueW03dUJCdUQgewogIGxlZnQ6IHZhcigtLXltN3VCQnVFKTsKICB0b3A6IHZhcigtLXltN3VCQnVFKTsKfS55bTd1QkJ1RyB7CiAgbGVmdDogdmFyKC0teW03dUJCdUgpOwp9LnltN3VCQnVJIHsKICBsZWZ0OiB2YXIoLS15bTd1QkJ1Sik7Cn0ueW03dUJCdUsgewogIGxlZnQ6IHZhcigtLXltN3VCQnVMKTsKfS55bTd1QkJ1TSB7CiAgY29sb3I6IHJlZDsKfS55bTd1QkJ1TiB7CiAgY29sb3I6IHJlZDsKfQoueW03dUJCdU8gewogIGNvbG9yOiBibHVlOwp9LnltN3VCQnVQIHsKICBsZWZ0OiB2YXIoLS15bTd1QkJ1USk7Cn0ueW03dUJCdVIgewogIGNvbG9yOiB2YXIoLS15bTd1QkJ1Uyk7Cn0ueW03dUJCdVUgewogIGxlZnQ6IHZhcigtLXltN3VCQnVWKTsKfS55bTd1QkJ1VyB7CiAgbGVmdDogdmFyKC0teW03dUJCdVgpOwp9LnltN3VCQnVZIHsKICBsZWZ0OiB2YXIoLS15bTd1QkJ1Wik7Cn0ueW03dUJCdWEgewogIGxlZnQ6IHZhcigtLXltN3VCQnViKTsKfS55bTd1QkJ1YyB7CiAgbGVmdDogdmFyKC0teW03dUJCdWQpOwp9";
declare const x: () => number;
declare const on: () => boolean;
declare const color: string;
declare const userStyle: Record<string, string>;
const Dot = /*YAK Extracted CSS:
.ym7uBBu {
  left: var(--ym7uBBu1);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $x }, style)=>"ym7uBBu" + (style["--ym7uBBu1"] = /*#__PURE__*/ __yak_cssValue($x, "px"), ""));
export const Values = ()=><section>
    { /* a call that the style reads one time is written at its read */ }
    <div class="ym7uBBu" style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}/>
    { /* a value without a call */ }
    <div class="ym7uBBu" style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(4, "px")
    }}/>
    { /* no value: the helper gets `undefined`, like in the runtime */ }
    <div class="ym7uBBu" style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(void 0, "px")
    }}/>
    { /* other attributes and children stay */ }
    <div id="dot" class="ym7uBBu" style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}>
      text
    </div>
    { /* a user class merges with the class name */ }
    <div class={"ym7uBBu user"} style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}/>
  </section>;
const Color = /*YAK Extracted CSS:
.ym7uBBu2 {
  color: var(--ym7uBBu3);
  width: var(--ym7uBBu4);
}
*/ /*#__PURE__*/ __yak.__yak_span(2, ({ $color, $width }, style)=>"ym7uBBu2" + (style["--ym7uBBu3"] = `${$color}`, style["--ym7uBBu4"] = /*#__PURE__*/ __yak_cssValue($width, "px"), ""));
export const TwoVariables = ()=><span class="ym7uBBu2" style={{
        "--ym7uBBu3": `${color}`,
        "--ym7uBBu4": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}/>;
// a CSS variable inside a condition keeps the condition
const Box = /*YAK Extracted CSS:
.ym7uBBu6 {
  left: var(--ym7uBBu7);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $on, $x }, style)=>"ym7uBBu5" + ($on ? " ym7uBBu6" + (style["--ym7uBBu7"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "") : ""));
export const Conditions = ()=><section>
    { /* values without a call are written at each read */ }
    <div class={"ym7uBBu5" + (true ? " ym7uBBu6" : "")} style={{
        "--ym7uBBu7": true ? /*#__PURE__*/ __yak_cssValue(4, "px") : void 0
    }}/>
    { /* a call that is read two times or in a condition becomes an argument */ }
    <div class={((__yak_$on)=>"ym7uBBu5" + (__yak_$on ? " ym7uBBu6" : ""))(on())} style={((__yak_$on, __yak_$x)=>({
            "--ym7uBBu7": __yak_$on ? /*#__PURE__*/ __yak_cssValue(__yak_$x, "px") : void 0
        }))(on(), x())}/>
  </section>;
// both branches set a CSS variable
const Branches = /*YAK Extracted CSS:
.ym7uBBu9 {
  left: var(--ym7uBBuA);
}
.ym7uBBuB {
  right: var(--ym7uBBuC);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $on, $x }, style)=>"ym7uBBu8" + ($on ? " ym7uBBu9" + (style["--ym7uBBuA"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "") : " ym7uBBuB" + (style["--ym7uBBuC"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "")));
export const BothBranches = ()=><div class={((__yak_$on)=>"ym7uBBu8" + (__yak_$on ? " ym7uBBu9" : " ym7uBBuB"))(on())} style={((__yak_$on)=>({
            "--ym7uBBuA": __yak_$on ? /*#__PURE__*/ __yak_cssValue(4, "px") : void 0,
            "--ym7uBBuC": !__yak_$on ? /*#__PURE__*/ __yak_cssValue(4, "px") : void 0
        }))(on())}/>;
// a value that the fold function reads two times
const Twice = /*YAK Extracted CSS:
.ym7uBBuD {
  left: var(--ym7uBBuE);
  top: var(--ym7uBBuE);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $x }, style)=>"ym7uBBuD" + (style["--ym7uBBuE"] = /*#__PURE__*/ __yak_cssValue($x, "px"), ""));
export const ReadTwice = ()=><section>
    <div class="ym7uBBuD" style={{
        "--ym7uBBuE": /*#__PURE__*/ __yak_cssValue(4, "px")
    }}/>
    <div class="ym7uBBuD" style={{
        "--ym7uBBuE": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}/>
  </section>;
export const UserStyle = ()=><section>
    { /* the keys of a style object literal come first */ }
    <div style={{
        color: "red",
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }} class="ym7uBBu"/>
    <div style={{
        color,
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }} class="ym7uBBu"/>
    { /* an empty style object */ }
    <div style={{
        "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }} class="ym7uBBu"/>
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
.ym7uBBuG {
  left: var(--ym7uBBuH);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ $x }, style)=>"ym7uBBuF" + (isBig($x) ? " ym7uBBuG" + (style["--ym7uBBuH"] = /*#__PURE__*/ __yak_cssValue($x, "px"), "") : ""));
// a read of the theme keeps the runtime component
const Themed = /*YAK Extracted CSS:
.ym7uBBuI {
  left: var(--ym7uBBuJ);
}
*/ /*#__PURE__*/ __yak.__yak_div(3, ({}, style, theme)=>"ym7uBBuI" + (style["--ym7uBBuJ"] = /*#__PURE__*/ __yak_cssValue(theme.left, "px"), ""));
export const KeepsThemed = ()=><Themed/>;
// a prop that stays on the element and is a call
const Sized = /*YAK Extracted CSS:
.ym7uBBuK {
  left: var(--ym7uBBuL);
}
*/ /*#__PURE__*/ __yak.__yak_div(2, ({ width }, style)=>"ym7uBBuK" + (style["--ym7uBBuL"] = /*#__PURE__*/ __yak_cssValue(width, "px"), ""));
export const NativeProp = ()=><section>
    <div width={4} class="ym7uBBuK" style={{
        "--ym7uBBuL": /*#__PURE__*/ __yak_cssValue(4, "px")
    }}/>
    <Sized width={x()}/>
  </section>;
// The css prop. Its CSS variables go into the `style` attribute as well
export const CssProp = ()=><section>
    { /* no CSS variable: folds into the class */ }
    <div class={/*YAK Extracted CSS:
.ym7uBBuM {
  color: red;
}
*/ "ym7uBBuM"}/>
    { /* a condition without a CSS variable: folds into the class */ }
    <div class={/*YAK Extracted CSS:
.ym7uBBuN {
  color: red;
}
.ym7uBBuO {
  color: blue;
}
*/ "ym7uBBuN" + (on() ? " ym7uBBuO" : "")}/>
    { /* a CSS variable */ }
    <div class={/*YAK Extracted CSS:
.ym7uBBuP {
  left: var(--ym7uBBuQ);
}
*/ "ym7uBBuP"} style={{
        "--ym7uBBuQ": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }}/>
    { /* a CSS variable without a unit */ }
    <div class={/*YAK Extracted CSS:
.ym7uBBuR {
  color: var(--ym7uBBuS);
}
*/ "ym7uBBuR"} style={{
        "--ym7uBBuS": `${color}`
    }}/>
    { /* a CSS variable inside a condition */ }
    <div class={/*YAK Extracted CSS:
.ym7uBBuU {
  left: var(--ym7uBBuV);
}
*/ "ym7uBBuT" + (on() ? " ym7uBBuU" : "")} style={{
        "--ym7uBBuV": on() ? /*#__PURE__*/ __yak_cssValue(x(), "px") : void 0
    }}/>
    { /* a CSS variable next to a class */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.ym7uBBuW {
  left: var(--ym7uBBuX);
}
*/ /*#__PURE__*/ css({
        "--ym7uBBuX": /*#__PURE__*/ __yak_cssValue(()=>x(), "px")
    }, "ym7uBBuW"), {
        class: "user"
    })}/>
    { /* a CSS variable next to a style object literal */ }
    <div style={{
        color: "red",
        "--ym7uBBuZ": /*#__PURE__*/ __yak_cssValue(x(), "px")
    }} class={/*YAK Extracted CSS:
.ym7uBBuY {
  left: var(--ym7uBBuZ);
}
*/ "ym7uBBuY"}/>
    { /* a CSS variable next to a style that is no object literal */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.ym7uBBua {
  left: var(--ym7uBBub);
}
*/ /*#__PURE__*/ css({
        "--ym7uBBub": /*#__PURE__*/ __yak_cssValue(()=>x(), "px")
    }, "ym7uBBua"), {
        style: userStyle
    })}/>
    { /* a CSS variable next to a spread of props */ }
    <div {...__yak_mergeCssProp(/*YAK Extracted CSS:
.ym7uBBuc {
  left: var(--ym7uBBud);
}
*/ /*#__PURE__*/ css({
        "--ym7uBBud": /*#__PURE__*/ __yak_cssValue(()=>x(), "px")
    }, "ym7uBBuc"), userStyle)}/>
  </section>;
