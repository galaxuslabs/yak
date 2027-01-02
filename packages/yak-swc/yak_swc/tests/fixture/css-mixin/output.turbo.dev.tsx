import { atoms, styled, css, __yak_cssValue } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "data:text/css;base64,LmlucHV0X1RoZW1lZEJ1dHRvbl9tN3VCQnUgewogIHBhZGRpbmc6IDEwcHggMjBweDsKICBib3JkZXI6IG5vbmU7CiAgYm9yZGVyLXJhZGl1czogNXB4OwogIGN1cnNvcjogcG9pbnRlcjsKfQouaW5wdXRfVGhlbWVkQnV0dG9uX19cJGFjdGl2ZV9tN3VCQnUgewogIGJhY2tncm91bmQtY29sb3I6ICNmMGYwZjA7CiAgbWF4LXdpZHRoOiB2YXIoLS1pbnB1dF9UaGVtZWRCdXR0b25fX21heC13aWR0aF9tN3VCQnUpOwp9Ci5pbnB1dF9UaGVtZWRCdXR0b25fbTd1QkJ1IHsKICB3aWR0aDogdmFyKC0taW5wdXRfVGhlbWVkQnV0dG9uX193aWR0aF9tN3VCQnUpOwp9Ci5pbnB1dF9UaGVtZWRCdXR0b25fX19tN3VCQnUgewogIGNvbG9yOiByZWQ7Cn0uaW5wdXRfQ3VzdG9tVGhlbWVkQnV0dG9uX203dUJCdSB7CiAgY29sb3I6IHJlZDsKICBwYWRkaW5nOiAxMHB4IDIwcHg7CiAgYm9yZGVyOiBub25lOwogIGJvcmRlci1yYWRpdXM6IDVweDsKICBjdXJzb3I6IHBvaW50ZXI7Cn0KLmlucHV0X0N1c3RvbVRoZW1lZEJ1dHRvbl9fXCRhY3RpdmVfbTd1QkJ1IHsKICBiYWNrZ3JvdW5kLWNvbG9yOiAjZjBmMGYwOwogIG1heC13aWR0aDogdmFyKC0taW5wdXRfQ3VzdG9tVGhlbWVkQnV0dG9uX19tYXgtd2lkdGhfbTd1QkJ1KTsKfQouaW5wdXRfQ3VzdG9tVGhlbWVkQnV0dG9uX203dUJCdSB7CiAgd2lkdGg6IHZhcigtLWlucHV0X0N1c3RvbVRoZW1lZEJ1dHRvbl9fd2lkdGhfbTd1QkJ1KTsKfQouaW5wdXRfQ3VzdG9tVGhlbWVkQnV0dG9uX19fbTd1QkJ1IHsKICBjb2xvcjogcmVkOwp9LmlucHV0X1NpemVkX19fbTd1QkJ1IHsKICBwYWRkaW5nOiA0cHg7Cn0KLmlucHV0X1NpemVkX19fbTd1QkJ1LTAxIHsKICBwYWRkaW5nOiA4cHg7Cn0KLmlucHV0X1NpemVkX3NtYWxsX19fbTd1QkJ1IHsKICB0b3A6IDFweDsKfQouaW5wdXRfU2l6ZWRfbGFyZ2VfX19tN3VCQnUgewogIHRvcDogMnB4Owp9Ci5pbnB1dF9zdHlsZXNfc21hbGxfX19tN3VCQnUgewogIGxlZnQ6IDFweDsKfQouaW5wdXRfc3R5bGVzX2xhcmdlX19fbTd1QkJ1IHsKICBsZWZ0OiAycHg7Cn0=";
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
