"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import QuoteCanvas from "@/components/quote/QuoteCanvas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const HERO_PRESETS = [
  {
    key: "brutalist",
    label: "Brutalist",
    image: "/library/library-08.jpg",
    palette: "brand",
    fontFamily: "display",
  },
  {
    key: "editorial",
    label: "Editorial",
    image: "/library/library-06.jpg",
    palette: "brand",
    fontFamily: "serif",
  },
  {
    key: "glass",
    label: "Glass Card",
    image: "/library/library-02.jpg",
    palette: "brand",
    fontFamily: "sans",
  },
  {
    key: "social",
    label: "Social Note",
    image: "/library/library-07.jpg",
    palette: "brand",
    fontFamily: "sans",
  },
];

export default function HeroStudioPreview() {
  const [activeKey, setActiveKey] = useState("brutalist");
  const [quoteText, setQuoteText] = useState(
    "Great writing deserves visuals that stop the scroll."
  );
  const preset =
    HERO_PRESETS.find((item) => item.key === activeKey) || HERO_PRESETS[0];

  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card/90 p-5 shadow-lg backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {HERO_PRESETS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveKey(item.key)}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition",
                activeKey === item.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <Button asChild size="xs" variant="ghost">
          <Link href={`/playground?template=${preset.key}`}>
            Customize
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </div>

      <QuoteCanvas
        prompt={quoteText}
        author="Quote-Me Studio"
        tag="design"
        image={preset.image}
        layoutKey={preset.key}
        styleConfig={{
          fontFamily: preset.fontFamily,
          palette: preset.palette,
          imageScale: 1.25,
        }}
        className="mx-auto max-w-none"
      />

      <Input
        value={quoteText}
        onChange={(e) => setQuoteText(e.target.value)}
        placeholder="Type your own quote to preview live…"
        aria-label="Live hero quote preview"
        className="text-sm"
      />
    </div>
  );
}
