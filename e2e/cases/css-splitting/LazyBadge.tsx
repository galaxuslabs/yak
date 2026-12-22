import { Badge } from "./Badge";
import { Price } from "./Price";

export default function LazyBadge() {
  return (
    <>
      <Badge>Badge</Badge>
      <Price data-testid="price">Price</Price>
    </>
  );
}
