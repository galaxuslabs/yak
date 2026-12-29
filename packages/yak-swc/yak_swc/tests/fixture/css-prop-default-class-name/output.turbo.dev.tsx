import { css } from "@yak/react/internal";
import "data:text/css;base64,LmlucHV0X3lha19tN3VCQnUgewogIGJhY2tncm91bmQ6IHJlZDsKfQ==";
// Regression test for #834: a falsy conditional css prop must fall back to
// `undefined` so the component's default className is kept instead of being
// overridden with an empty string.
function DefaultClassButton({ className = "default-button" }: {
    className?: string;
}) {
    return <button className={className}>Default class test</button>;
}
<DefaultClassButton className={/*YAK Extracted CSS:
.input_yak_m7uBBu {
  background: red;
}
*/ false ? "input_yak_m7uBBu" : undefined}/>;
