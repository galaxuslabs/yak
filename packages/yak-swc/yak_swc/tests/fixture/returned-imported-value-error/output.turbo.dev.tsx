import { css, styled } from "@yak/react/internal";
import { outlined } from "./other";
import * as mixins from "./mixins";
import * as __yak from "@yak/react/internal";
const local = /*#__PURE__*/ css();
const getMixin = ()=>outlined;
// an imported value that a function returns
const Imported = /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_Imported_m7uBBu", (p)=>p.$on && outlined), {
    "displayName": "Imported"
});
const Namespace = /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_Namespace_m7uBBu", (p)=>p.$on ? mixins.large : null), {
    "displayName": "Namespace"
});
const OptionalChain = /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_OptionalChain_m7uBBu", (p)=>p.$on && mixins?.large), {
    "displayName": "OptionalChain"
});
const Block = /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_Block_m7uBBu", (p)=>{
    if (p.$on) {
        return outlined;
    }
    return null;
}), {
    "displayName": "Block"
});
// a call that a function returns
const Call = /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_Call_m7uBBu", ()=>getMixin()), {
    "displayName": "Call"
});
const size = (big?: boolean)=>big ? local : null;
const Helper = /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_Helper_m7uBBu", (p)=>size(p.$big)), {
    "displayName": "Helper"
});
const objectOfMixins = {
    local,
    large: /*#__PURE__*/ css()
};
type Lookup = {
    $key: "local" | "large";
};
// a mixin that a function picks with a key
const ImportedLookup = /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_ImportedLookup_m7uBBu", (p)=>mixins?.[p.$key]), {
    "displayName": "ImportedLookup"
});
const LocalLookup = /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_div("input_LocalLookup_m7uBBu", (p)=>objectOfMixins[p.$key]), {
    "displayName": "LocalLookup"
});
