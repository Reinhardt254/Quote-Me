"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import QuoteCanvas from "@/components/quote/QuoteCanvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ASPECT_RATIOS,
  PALETTE_PRESETS,
  TEMPLATE_CATEGORIES,
} from "@/lib/quote-presets";
import { useSession } from "@lib/auth-client";

function TemplatesGalleryInner() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const [templates, setTemplates] = useState([]);
  const [category, setCategory] = useState(
    searchParams?.get("category") || "all"
  );
  const [liveQuote, setLiveQuote] = useState(
    "The best relationships are built on small, consistent acts of kindness."
  );
  const [liveAuthor, setLiveAuthor] = useState("Quote-Me");
  const [liveTag, setLiveTag] = useState("love");
  const [palette, setPalette] = useState("brand");
  const [ratio, setRatio] = useState("1:1");

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/templates");
      if (!response.ok) return;
      const data = await response.json();
      setTemplates(Array.isArray(data) ? data : []);
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    if (category === "all") return templates;
    return templates.filter((t) => t.category === category);
  }, [templates, category]);

  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-10">
      <div className="mb-8 flex flex-col gap-3">
        <Badge variant="secondary" className="w-fit gap-1.5">
          <Sparkles className="size-3.5" />
          Live preview gallery
        </Badge>
        <h1 className="text-4xl font-extrabold tracking-tight">
          Quote poster templates
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Type your own quote below to preview all {templates.length || 14}{" "}
          templates live, switch aspect ratios and palettes, then open any
          layout in the studio.
        </p>
      </div>

      {/* LIVE GLOBAL PREVIEW CONTROLS */}
      <Card className="mb-8">
        <CardContent className="grid gap-4 p-5 lg:grid-cols-[1.5fr_0.7fr_0.5fr]">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="live-quote">Live preview quote</Label>
            <Input
              id="live-quote"
              value={liveQuote}
              onChange={(e) => setLiveQuote(e.target.value)}
              placeholder="Type your quote to update all templates…"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="live-author">Author</Label>
            <Input
              id="live-author"
              value={liveAuthor}
              onChange={(e) => setLiveAuthor(e.target.value)}
              placeholder="Optional author"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="live-tag">Tag</Label>
            <Input
              id="live-tag"
              value={liveTag}
              onChange={(e) => setLiveTag(e.target.value)}
              placeholder="love"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 lg:col-span-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {TEMPLATE_CATEGORIES.map((cat) => (
                <Button
                  key={cat.key}
                  type="button"
                  size="sm"
                  variant={category === cat.key ? "default" : "outline"}
                  onClick={() => setCategory(cat.key)}
                >
                  {cat.label}
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1">
                {Object.values(ASPECT_RATIOS).map((r) => (
                  <Button
                    key={r.key}
                    type="button"
                    size="xs"
                    variant={ratio === r.key ? "secondary" : "outline"}
                    onClick={() => setRatio(r.key)}
                  >
                    {r.key}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                {Object.values(PALETTE_PRESETS).map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    title={p.label}
                    onClick={() => setPalette(p.key)}
                    style={{ backgroundColor: p.accent }}
                    className={`size-6 cursor-pointer rounded-full border-2 transition ${
                      palette === p.key
                        ? "scale-110 border-foreground"
                        : "border-transparent"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* TEMPLATE CARDS */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((template) => (
          <Card
            key={template.id}
            className="flex flex-col overflow-hidden transition hover:shadow-md"
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">{template.name}</CardTitle>
                <Badge variant="outline" className="capitalize">
                  {template.category}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {template.description}
              </p>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-4">
              <div className="flex items-center justify-center rounded-xl bg-muted/30 p-2">
                <QuoteCanvas
                  prompt={liveQuote}
                  author={liveAuthor}
                  tag={liveTag}
                  image={template.defaultImage?.url || ""}
                  layoutKey={template.layoutKey}
                  aspectRatio={ratio}
                  styleConfig={{ palette }}
                  className={ratio === "9:16" ? "max-w-[200px]" : "max-w-none"}
                />
              </div>

              <div className="mt-auto grid grid-cols-2 gap-2">
                <Button asChild size="sm">
                  <Link
                    href={
                      session?.user
                        ? `/dashboard/quotes/new?template=${template.slug}`
                        : `/playground?template=${template.slug}`
                    }
                  >
                    Use template
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/playground?template=${template.slug}`}>
                    Try free
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export default function TemplatesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-12 text-muted-foreground">
          Loading templates…
        </div>
      }
    >
      <TemplatesGalleryInner />
    </Suspense>
  );
}
