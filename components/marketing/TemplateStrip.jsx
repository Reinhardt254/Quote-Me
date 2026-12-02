"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import QuoteCanvas from "@/components/quote/QuoteCanvas";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSession } from "@lib/auth-client";

const SAMPLE =
  "The best relationships are built on small, consistent acts of kindness.";

const TemplateStrip = ({ limit = 6 }) => {
  const { data: session } = useSession();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/templates");
        if (!response.ok) return;
        const data = await response.json();
        setTemplates(Array.isArray(data) ? data : []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const visible = limit ? templates.slice(0, limit) : templates;

  return (
    <section
      id="templates"
      className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10"
    >
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="secondary" className="mb-3">
            Template gallery
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight">
            {templates.length || 14} ready-to-ship quote layouts
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            From minimal LinkedIn accent bars to Polaroid frames, glass cards,
            social notes, and bold brutalist posters.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/templates">
              Browse all templates
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild>
            <Link href={session?.user ? "/dashboard/quotes/new" : "/playground"}>
              Open studio
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {loading
          ? Array.from({ length: limit || 6 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <CardHeader className="space-y-2 pb-3">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="aspect-square w-full" />
                </CardContent>
              </Card>
            ))
          : visible.map((template) => (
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
                  <QuoteCanvas
                    prompt={SAMPLE}
                    author="Quote-Me"
                    tag="love"
                    image={template.defaultImage?.url || ""}
                    layoutKey={template.layoutKey}
                    className="mx-auto max-w-none"
                  />
                  <Button asChild variant="outline" size="sm" className="mt-auto">
                    <Link
                      href={
                        session?.user
                          ? `/dashboard/quotes/new?template=${template.slug}`
                          : `/playground?template=${template.slug}`
                      }
                    >
                      Use {template.name}
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
      </div>
    </section>
  );
};

export default TemplateStrip;
