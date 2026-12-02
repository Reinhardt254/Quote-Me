import { Suspense } from "react";
import QuoteEditor from "@/components/quote/QuoteEditor";

export default function NewQuotePage() {
  return (
    <Suspense
      fallback={<p className="text-sm text-muted-foreground">Loading studio…</p>}
    >
      <QuoteEditor mode="create" />
    </Suspense>
  );
}
