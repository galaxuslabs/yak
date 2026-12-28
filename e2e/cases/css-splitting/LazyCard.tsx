import { styled } from "@yak/react";
import { Card } from "./Card";
import { Price } from "./Price";

// Has the same specificity as Card, so its rule must come after the one of Card
const HighlightedCard = styled(Card)`
  color: rgb(0, 200, 0);
`;

export default function LazyCard() {
  return (
    <>
      <HighlightedCard data-testid="highlighted-card">Highlighted card</HighlightedCard>
      <Price data-testid="price">Price</Price>
    </>
  );
}
