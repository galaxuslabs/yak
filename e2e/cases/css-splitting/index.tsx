import { lazy, Suspense, useState } from "react";
import { Badge } from "./Badge";
import { Card } from "./Card";
import { PageOnly } from "./PageOnly";

// Every component file is used by a different set of chunks:
//
//   PageOnly  page
//   Card      page, LazyCard
//   Badge     page, LazyGlobal
//   Price     LazyCard, LazyGlobal
//
// A bundler that treats their CSS as global has to write one stylesheet for each
const LazyCard = lazy(() => import("./LazyCard"));
const LazyGlobal = lazy(() => import("./LazyGlobal"));

export default function App() {
  const [part, setPart] = useState<"card" | "global">();
  return (
    <div>
      <PageOnly data-testid="page-only">Page only</PageOnly>
      <Card data-testid="card">Card</Card>
      <Badge data-testid="badge">Badge</Badge>
      <button data-testid="show-card" onClick={() => setPart("card")}>
        Show card
      </button>
      <button data-testid="show-global" onClick={() => setPart("global")}>
        Show global
      </button>
      <Suspense>
        {part === "card" && <LazyCard />}
        {part === "global" && <LazyGlobal />}
      </Suspense>
    </div>
  );
}
