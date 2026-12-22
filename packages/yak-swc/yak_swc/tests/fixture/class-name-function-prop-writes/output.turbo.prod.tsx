import { css, styled, __yak_cssValue } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "data:text/css+isolated;base64,LnltN3VCQnUgewogIGxlZnQ6IHZhcigtLXltN3VCQnUxKTsKICB0b3A6IHZhcigtLXltN3VCQnUyKTsKfS55bTd1QkJ1NCB7CiAgY29sb3I6IHJlZDsKfS55bTd1QkJ1NiB7CiAgY29sb3I6IHJlZDsKfS55bTd1QkJ1OCB7CiAgY29sb3I6IHJlZDsKfS55bTd1QkJ1QSB7CiAgY29sb3I6IHJlZDsKfS55bTd1QkJ1QyB7CiAgY29sb3I6IHJlZDsKfS55bTd1QkJ1RSB7CiAgY29sb3I6IHJlZDsKfQ==";
// a write to a prop stops the fold, see `fail_for_write`
// both functions read the same prop
const Shared = /*YAK Extracted CSS:
.ym7uBBu {
  left: var(--ym7uBBu1);
  top: var(--ym7uBBu2);
}
*/ /*#__PURE__*/ __yak.__yak_p("ym7uBBu", {
    "--ym7uBBu1": /*#__PURE__*/ __yak_cssValue(({ $n })=>$n++, "px"),
    "--ym7uBBu2": /*#__PURE__*/ __yak_cssValue(({ $n })=>$n, "px")
});
const Member = /*YAK Extracted CSS:
.ym7uBBu4 {
  color: red;
}
*/ /*#__PURE__*/ __yak.__yak_p("ym7uBBu3", (p)=>p.$n-- > 0 && /*#__PURE__*/ css("ym7uBBu4"));
const Delete = /*YAK Extracted CSS:
.ym7uBBu6 {
  color: red;
}
*/ /*#__PURE__*/ __yak.__yak_p("ym7uBBu5", (p)=>(delete p.$n) && /*#__PURE__*/ css("ym7uBBu6"));
const Parens = /*YAK Extracted CSS:
.ym7uBBu8 {
  color: red;
}
*/ /*#__PURE__*/ __yak.__yak_p("ym7uBBu7", ({ $n })=>($n = 1) && /*#__PURE__*/ css("ym7uBBu8"));
const Pattern = /*YAK Extracted CSS:
.ym7uBBuA {
  color: red;
}
*/ /*#__PURE__*/ __yak.__yak_p("ym7uBBu9", (p)=>[
        1
    ].map(()=>([p.$n] = [
            2
        ])) && /*#__PURE__*/ css("ym7uBBuA"));
// folds: the inner `$n` is the parameter of the inner arrow function
const Shadowed = /*YAK Extracted CSS:
.ym7uBBuC {
  color: red;
}
*/ /*#__PURE__*/ __yak.__yak_p(0, ({ $n })=>"ym7uBBuB" + ($n > 0 && [
        1
    ].map(($n)=>$n++)[0] > 0 ? " ym7uBBuC" : ""));
// folds: `$n.count` is a property of the value and not the prop
const Property = /*YAK Extracted CSS:
.ym7uBBuE {
  color: red;
}
*/ /*#__PURE__*/ __yak.__yak_p(0, ({ $n })=>"ym7uBBuD" + ($n.count++ > 0 ? " ym7uBBuE" : ""));
export const usages = <>
    <Shared $n={3}/>
    <Member $n={1}/>
    <Delete $n={1}/>
    <Parens $n={1}/>
    <Pattern $n={1}/>
    <p className={"ym7uBBuB" + (1 > 0 && [
    1
].map(($n)=>$n++)[0] > 0 ? " ym7uBBuC" : "")}/>
    <p className={((__yak_$n)=>"ym7uBBuD" + (__yak_$n.count++ > 0 ? " ym7uBBuE" : ""))({
    count: 1
})}/>
  </>;
