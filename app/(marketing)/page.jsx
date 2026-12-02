import Link from "next/link";
import {
  ArrowRight,
  Download,
  FolderHeart,
  Layers,
  Palette,
  Sliders,
  Sparkles,
  Wand2,
} from "lucide-react";
import HeroStudioPreview from "@/components/marketing/HeroStudioPreview";
import TemplateStrip from "@/components/marketing/TemplateStrip";
import Feeds from "@components/Feeds";
import QuoteCanvas from "@/components/quote/QuoteCanvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPlatformStats, listQuotes } from "@lib/quotes";
import { stripHtml } from "@/lib/sanitize-html";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    step: "01",
    title: "Write or remix a quote",
    description:
      "Draft your own line with optional author attribution, or remix any community poster with one click.",
  },
  {
    step: "02",
    title: "Pick a layout & format",
    description:
      "Switch between 14 curated templates, 4 social ratios (1:1, 4:5, 9:16, 16:9), fonts, and brand palettes.",
  },
  {
    step: "03",
    title: "Export & organize",
    description:
      "Download crisp 1× or 2× PNG/JPEG posters, copy directly to clipboard, or file into collections.",
  },
];

const FEATURES = [
  {
    icon: Layers,
    title: "14 studio-grade layouts",
    description:
      "Minimal, Editorial, Polaroid, Glass Card, Brutalist, Duotone, Social Note, and more — all scaled cleanly.",
  },
  {
    icon: Sliders,
    title: "Multi-platform formats",
    description:
      "One quote, four native sizes: Instagram Square, Portrait 4:5, Story 9:16, and Wide 16:9 covers.",
  },
  {
    icon: Palette,
    title: "Creator Brand Kit",
    description:
      "Save your default @handle watermark, font pairing, and color palette so every new poster stays on-brand.",
  },
  {
    icon: Download,
    title: "HD PNG, JPEG & Clipboard",
    description:
      "Export at standard or 2× Retina resolution, or copy the rendered image directly to paste into social apps.",
  },
  {
    icon: FolderHeart,
    title: "Collections & Favorites",
    description:
      "Group posters into campaign folders, save drafts privately, and bookmark community inspiration.",
  },
  {
    icon: Wand2,
    title: "No-signup Playground",
    description:
      "Test every template, font, and stock photo right in your browser before creating an account.",
  },
];

export default async function Home() {
  const [stats, featuredList] = await Promise.all([
    getPlatformStats().catch(() => ({
      publishedQuotes: 0,
      activeTemplates: 14,
      images: 16,
      downloads: 0,
    })),
    listQuotes({ featuredOnly: true }).catch(() => []),
  ]);

  const featured = featuredList[0] || null;

  return (
    <>
      {/* HERO */}
      <section className="mx-auto grid w-full max-w-7xl items-center gap-10 px-6 pb-14 pt-12 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:pt-20">
        <div className="flex flex-col items-start gap-6">
          <Badge variant="secondary" className="gap-1.5">
            <Sparkles className="size-3.5" />
            14 templates · 4 social formats · Instant HD export
          </Badge>

          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Turn words into{" "}
            <span className="orange_gradient">scroll-stopping</span> quote
            posters
          </h1>

          <p className="max-w-xl text-lg text-muted-foreground">
            Quote-Me is a modern SaaS quote studio. Write, style with your brand
            kit, switch social aspect ratios, and export crisp posters in
            seconds.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/playground">
                Try live playground
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/templates">Explore 14 templates</Link>
            </Button>
          </div>

          <div className="grid w-full max-w-lg grid-cols-3 gap-4 border-t pt-6">
            <div>
              <p className="text-2xl font-bold text-foreground">
                {stats.activeTemplates || 14}
              </p>
              <p className="text-xs text-muted-foreground">Curated layouts</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {stats.images || 16}+
              </p>
              <p className="text-xs text-muted-foreground">Stock backgrounds</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {stats.publishedQuotes}
              </p>
              <p className="text-xs text-muted-foreground">Community posters</p>
            </div>
          </div>
        </div>

        <HeroStudioPreview />
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-border/70 bg-muted/30 py-14">
        <div className="mx-auto w-full max-w-7xl px-6 sm:px-10">
          <div className="mb-8 flex flex-col gap-2">
            <Badge variant="outline" className="w-fit">
              Workflow
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              From raw idea to published poster in three steps
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <Card key={item.step}>
                <CardHeader className="pb-2">
                  <span className="text-xs font-bold tracking-widest text-primary">
                    STEP {item.step}
                  </span>
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED QUOTE OF THE DAY */}
      {featured ? (
        <section className="mx-auto w-full max-w-7xl px-6 pt-16 sm:px-10">
          <Card className="overflow-hidden border-primary/25 bg-card">
            <CardContent className="grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-[360px_1fr]">
              <QuoteCanvas
                prompt={featured.prompt}
                author={featured.author}
                tag={featured.tag}
                image={featured.image || ""}
                layoutKey={featured.template?.layoutKey || "brutalist"}
                aspectRatio={featured.aspectRatio || "1:1"}
                styleConfig={featured.styleConfig}
                creator={featured.creator}
                className="mx-auto max-w-sm"
              />
              <div className="flex flex-col items-start gap-4">
                <Badge variant="secondary">Quote of the Day</Badge>
                <blockquote className="text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
                  “{stripHtml(featured.prompt)}”
                </blockquote>
                <p className="text-sm text-muted-foreground">
                  Created by{" "}
                  <Link
                    href={`/u/${encodeURIComponent(
                      featured.creator?.username || "creator"
                    )}`}
                    className="font-semibold text-foreground hover:underline"
                  >
                    @{featured.creator?.username || "creator"}
                  </Link>{" "}
                  using{" "}
                  <span className="font-medium text-foreground">
                    {featured.template?.name || "Classic"}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button asChild>
                    <Link href={`/quotes/${featured._id}`}>
                      Open poster page
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href={`/playground?remix=${featured._id}`}>
                      Remix this style
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      ) : null}

      {/* TEMPLATE SHOWCASE */}
      <TemplateStrip limit={6} />

      {/* FEATURE BENTO */}
      <section className="border-y border-border/70 bg-muted/30 py-16">
        <div className="mx-auto w-full max-w-7xl px-6 sm:px-10">
          <div className="mb-10 max-w-2xl">
            <Badge variant="secondary" className="mb-3">
              Built for creators
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight">
              Everything you need to ship consistent quote graphics
            </h2>
            <p className="mt-2 text-muted-foreground">
              Designed like a focused creative suite — zero cluttered timelines,
              zero broken exports.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => (
              <Card key={feat.title}>
                <CardHeader className="gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feat.icon className="size-5" />
                  </span>
                  <CardTitle className="text-base">{feat.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {feat.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* COMMUNITY DISCOVER PREVIEW */}
      <Feeds limit={6} />

      {/* FINAL CTA */}
      <section className="mx-auto w-full max-w-7xl px-6 pb-20 sm:px-10">
        <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-foreground px-8 py-12 text-center text-background sm:flex-row sm:text-left">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to build your quote library?
            </h2>
            <p className="mt-2 text-sm text-background/75 sm:text-base">
              Start in the no-signup Playground or sign in with Google to save
              collections, customize your Brand Kit, and publish to your public
              creator page.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/playground">Open playground</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-background/25 bg-transparent text-background hover:bg-background hover:text-foreground"
            >
              <Link href="/explore">Explore community</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
