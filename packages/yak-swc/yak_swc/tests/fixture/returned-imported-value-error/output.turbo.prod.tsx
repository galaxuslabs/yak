import { css, styled } from "@yak/react/internal";
import { outlined } from "./other";
import * as mixins from "./mixins";
import * as __yak from "@yak/react/internal";
const local = /*#__PURE__*/ css();
const getMixin = ()=>outlined;
// an imported value that a function returns
const Imported = /*#__PURE__*/ __yak.__yak_div("ym7uBBu1", (p)=>p.$on && outlined);
const Namespace = /*#__PURE__*/ __yak.__yak_div("ym7uBBu2", (p)=>p.$on ? mixins.large : null);
const OptionalChain = /*#__PURE__*/ __yak.__yak_div("ym7uBBu3", (p)=>p.$on && mixins?.large);
const Block = /*#__PURE__*/ __yak.__yak_div("ym7uBBu4", (p)=>{
    if (p.$on) {
        return outlined;
    }
    return null;
});
// a call that a function returns
const Call = /*#__PURE__*/ __yak.__yak_div("ym7uBBu5", ()=>getMixin());
const size = (big?: boolean)=>big ? local : null;
const Helper = /*#__PURE__*/ __yak.__yak_div("ym7uBBu6", (p)=>size(p.$big));
const objectOfMixins = {
    local,
    large: /*#__PURE__*/ css()
};
type Lookup = {
    $key: "local" | "large";
};
// a mixin that a function picks with a key
const ImportedLookup = /*#__PURE__*/ __yak.__yak_div("ym7uBBu8", (p)=>mixins?.[p.$key]);
const LocalLookup = /*#__PURE__*/ __yak.__yak_div("ym7uBBu9", (p)=>objectOfMixins[p.$key]);
