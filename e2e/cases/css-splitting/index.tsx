import { lazy, Suspense, useState } from "react";
import { Badge } from "./Badge";
import { Card } from "./Card";
import { PageOnly } from "./PageOnly";

// Every component file is used by a different set of chunks:
//
//   PageOnly  page
//   Card      page, LazyCard
//   Badge     page, LazyBadge
//   Price     LazyCard, LazyBadge
//
// A bundler that treats their CSS as global has to write one stylesheet for each
const LazyCard = lazy(() => import("./LazyCard"));
const LazyBadge = lazy(() => import("./LazyBadge"));

export default function App() {
  const [part, setPart] = useState<"card" | "badge">();
  return (
    <div>
      <PageOnly data-testid="page-only">Page only</PageOnly>
      <Card data-testid="card">Card</Card>
      <Badge data-testid="badge">Badge</Badge>
      <button data-testid="show-card" onClick={() => setPart("card")}>
        Show card
      </button>
      <button data-testid="show-badge" onClick={() => setPart("badge")}>
        Show badge
      </button>
      <Suspense>
        {part === "card" && <LazyCard />}
        {part === "badge" && <LazyBadge />}
      </Suspense>
    </div>
  );
}
