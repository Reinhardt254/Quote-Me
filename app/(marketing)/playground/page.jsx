import { Suspense } from "react";
import QuoteEditor from "@/components/quote/QuoteEditor";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Playground — Quote-Me",
  description: "Try all 14 Quote-Me poster templates without signing up.",
};

export default function PlaygroundPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-10">
      <div className="mb-8 flex flex-col gap-2">
        <Badge variant="secondary" className="w-fit">
          No sign-up required
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Quote Studio Playground
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Test all 14 layouts, 4 social formats, custom typography, and color
          palettes. Download instantly or sign in to save to your dashboard.
        </p>
      </div>

      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">Loading studio…</p>
        }
      >
        <QuoteEditor mode="playground" />
      </Suspense>
    </section>
  );
}
