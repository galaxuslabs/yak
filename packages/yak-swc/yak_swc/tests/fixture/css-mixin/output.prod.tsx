import { atoms, styled, css, __yak_cssValue } from "@yak/react/internal";
import * as __yak from "@yak/react/internal";
import "./input.yak.css!=!./input?./input.yak.css";
const buttonStyles = /*#__PURE__*/ css(({ $active })=>$active && /*#__PURE__*/ css("ym7uBBu1", {
        "--ym7uBBu2": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 15, "px")
    }), function({ $letters }) {
    return $letters > 5 && /*#__PURE__*/ css("ym7uBBu4");
}, {
    "--ym7uBBu3": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 10, "px")
});
export const ThemedButton = /*YAK EXPORTED STYLED:ThemedButton:ym7uBBu5*//*YAK Extracted CSS:
.ym7uBBu5 {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.ym7uBBu6 {
  background-color: #f0f0f0;
  max-width: var(--ym7uBBu7);
}
.ym7uBBu5 {
  width: var(--ym7uBBu8);
}
.ym7uBBu9 {
  color: red;
}
*/ /*#__PURE__*/ __yak.__yak_button("ym7uBBu5", ({ $active })=>$active && /*#__PURE__*/ css("ym7uBBu6", {
        "--ym7uBBu7": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 15, "px")
    }), function({ $letters }) {
    return $letters > 5 && /*#__PURE__*/ css("ym7uBBu9");
}, {
    "--ym7uBBu8": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 10, "px")
});
export const CustomThemedButton = /*YAK EXPORTED STYLED:CustomThemedButton:ym7uBBuA*//*YAK Extracted CSS:
.ym7uBBuA {
  color: red;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.ym7uBBuB {
  background-color: #f0f0f0;
  max-width: var(--ym7uBBuC);
}
.ym7uBBuA {
  width: var(--ym7uBBuD);
}
.ym7uBBuE {
  color: red;
}
*/ /*#__PURE__*/ __yak.__yak_button("ym7uBBuA", ({ $active })=>$active && /*#__PURE__*/ css("ym7uBBuB", {
        "--ym7uBBuC": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 15, "px")
    }), function({ $letters }) {
    return $letters > 5 && /*#__PURE__*/ css("ym7uBBuE");
}, {
    "--ym7uBBuD": /*#__PURE__*/ __yak_cssValue(({ $letters })=>$letters * 10, "px")
});
const sizes = {
    small: /*#__PURE__*/ css(),
    large: /*#__PURE__*/ css()
};
const spacing = {
    small: atoms("m-1"),
    large: atoms("m-2")
};
export const Sized = /*YAK EXPORTED STYLED:Sized:ym7uBBuH*//*YAK Extracted CSS:
.ym7uBBuI {
  padding: 4px;
}
.ym7uBBuJ {
  padding: 8px;
}
.ym7uBBuK {
  top: 1px;
}
.ym7uBBuL {
  top: 2px;
}
.ym7uBBuM {
  left: 1px;
}
.ym7uBBuN {
  left: 2px;
}
*/ /*#__PURE__*/ __yak.__yak_button("ym7uBBuH", ({ $size })=>$size === "small" ? /*#__PURE__*/ css("ym7uBBuI") : /*#__PURE__*/ css("ym7uBBuJ"), ({ $size })=>spacing[$size], ({ $size })=>({
        small: /*#__PURE__*/ css("ym7uBBuK"),
        large: /*#__PURE__*/ css("ym7uBBuL")
    })[$size], ({ $size })=>{
    const styles = {
        small: /*#__PURE__*/ css("ym7uBBuM"),
        large: /*#__PURE__*/ css("ym7uBBuN")
    };
    return styles[$size];
});
