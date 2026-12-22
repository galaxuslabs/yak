import { globalStyle } from "@yak/react";
import { Badge } from "./Badge";
import { Price } from "./Price";

globalStyle`
  body {
    background-color: rgb(4, 5, 6);
  }
`;

export default function LazyGlobal() {
  return (
    <>
      <Badge>Badge</Badge>
      <Price data-testid="price">Price</Price>
    </>
  );
}
