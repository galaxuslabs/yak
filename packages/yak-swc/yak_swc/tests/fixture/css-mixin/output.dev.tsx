import { atoms, styled, css, __yak_cssValue } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "./input.yak.css!=!./input?./input.yak.css";
const buttonStyles = /*#__PURE__*/ css(({ $active })=>$active && /*#__PURE__*/ css("input_buttonStyles__$active_m7uBBu", {
        "--input_buttonStyles__max-width_m7uBBu": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 15, "px")
    }), function({ $letters }) {
    return $letters > 5 && /*#__PURE__*/ css("input_buttonStyles___m7uBBu");
}, {
    "--input_buttonStyles__width_m7uBBu": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 10, "px")
});
export const ThemedButton = /*YAK EXPORTED STYLED:ThemedButton:input_ThemedButton_m7uBBu*//*YAK Extracted CSS:
.input_ThemedButton_m7uBBu {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.input_ThemedButton__\$active_m7uBBu {
  background-color: #f0f0f0;
  max-width: var(--input_ThemedButton__max-width_m7uBBu);
}
.input_ThemedButton_m7uBBu {
  width: var(--input_ThemedButton__width_m7uBBu);
}
.input_ThemedButton___m7uBBu {
  color: red;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_button("input_ThemedButton_m7uBBu", ({ $active })=>$active && /*#__PURE__*/ css("input_ThemedButton__$active_m7uBBu", {
        "--input_ThemedButton__max-width_m7uBBu": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 15, "px")
    }), function({ $letters }) {
    return $letters > 5 && /*#__PURE__*/ css("input_ThemedButton___m7uBBu");
}, {
    "--input_ThemedButton__width_m7uBBu": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 10, "px")
}), {
    "displayName": "ThemedButton"
});
export const CustomThemedButton = /*YAK EXPORTED STYLED:CustomThemedButton:input_CustomThemedButton_m7uBBu*//*YAK Extracted CSS:
.input_CustomThemedButton_m7uBBu {
  color: red;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.input_CustomThemedButton__\$active_m7uBBu {
  background-color: #f0f0f0;
  max-width: var(--input_CustomThemedButton__max-width_m7uBBu);
}
.input_CustomThemedButton_m7uBBu {
  width: var(--input_CustomThemedButton__width_m7uBBu);
}
.input_CustomThemedButton___m7uBBu {
  color: red;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_button("input_CustomThemedButton_m7uBBu", ({ $active })=>$active && /*#__PURE__*/ css("input_CustomThemedButton__$active_m7uBBu", {
        "--input_CustomThemedButton__max-width_m7uBBu": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 15, "px")
    }), function({ $letters }) {
    return $letters > 5 && /*#__PURE__*/ css("input_CustomThemedButton___m7uBBu");
}, {
    "--input_CustomThemedButton__width_m7uBBu": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 10, "px")
}), {
    "displayName": "CustomThemedButton"
});
const sizes = {
    small: /*#__PURE__*/ css(),
    large: /*#__PURE__*/ css()
};
const spacing = {
    small: atoms("m-1"),
    large: atoms("m-2")
};
export const Sized = /*YAK EXPORTED STYLED:Sized:input_Sized_m7uBBu*//*YAK Extracted CSS:
.input_Sized___m7uBBu {
  padding: 4px;
}
.input_Sized___m7uBBu-01 {
  padding: 8px;
}
.input_Sized_small___m7uBBu {
  top: 1px;
}
.input_Sized_large___m7uBBu {
  top: 2px;
}
.input_styles_small___m7uBBu {
  left: 1px;
}
.input_styles_large___m7uBBu {
  left: 2px;
}
*/ /*#__PURE__*/ Object.assign(/*#__PURE__*/ __yak.__yak_button("input_Sized_m7uBBu", ({ $size })=>$size === "small" ? /*#__PURE__*/ css("input_Sized___m7uBBu") : /*#__PURE__*/ css("input_Sized___m7uBBu-01"), ({ $size })=>spacing[$size], ({ $size })=>({
        small: /*#__PURE__*/ css("input_Sized_small___m7uBBu"),
        large: /*#__PURE__*/ css("input_Sized_large___m7uBBu")
    })[$size], ({ $size })=>{
    const styles = {
        small: /*#__PURE__*/ css("input_styles_small___m7uBBu"),
        large: /*#__PURE__*/ css("input_styles_large___m7uBBu")
    };
    return styles[$size];
}), {
    "displayName": "Sized"
});
