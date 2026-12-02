"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Search, Sparkles } from "lucide-react";
import ListPagination from "@/components/ListPagination";
import { QuoteCardSkeletonGrid } from "@/components/quote/QuoteCardSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSession } from "@lib/auth-client";

const PAGE_SIZE = 12;

function studioHref({ text, category, signedIn }) {
  const params = new URLSearchParams({
    prompt: text,
    tag: category || "inspiration",
    template: "brutalist",
  });
  const base = signedIn ? "/dashboard/quotes/new" : "/playground";
  return `${base}?${params.toString()}`;
}

export default function LibraryPage() {
  const { data: session } = useSession();
  const signedIn = Boolean(session?.user);
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [category, debouncedSearch]);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });
      if (category && category !== "all") params.set("category", category);
      if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());

      try {
        const response = await fetch(`/api/catalog?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        setCategories(Array.isArray(data.categories) ? data.categories : []);
        setItems(Array.isArray(data.items) ? data.items : []);
        setTotal(Number(data.total) || 0);
        setTotalPages(Number(data.totalPages) || 1);
      } catch (error) {
        if (error.name !== "AbortError") console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [category, debouncedSearch, page]);

  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-10">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <Badge variant="secondary" className="w-fit gap-1.5">
            <BookOpen className="size-3.5" />
            Quote library
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight">
            Curated lines to remix
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Browse motivational, love, life, and more. Open any line in the
            studio with Brutalist as the default layout.
          </p>
        </div>
        <Button asChild>
          <Link href={signedIn ? "/dashboard/quotes/new" : "/playground"}>
            <Sparkles className="size-4" />
            Blank studio
          </Link>
        </Button>
      </div>

      <div className="mb-4 relative max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search quotes or categories…"
          className="pl-9"
        />
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={category === "all" ? "default" : "outline"}
          onClick={() => setCategory("all")}
        >
          All
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat}
            type="button"
            size="sm"
            variant={category === cat ? "default" : "outline"}
            onClick={() => setCategory(cat)}
            className="capitalize"
          >
            {cat}
          </Button>
        ))}
      </div>

      {loading ? (
        <QuoteCardSkeletonGrid count={6} />
      ) : items.length === 0 ? (
        <div className="rounded-xl border bg-card p-10 text-center">
          <p className="font-medium">No quotes matched your filters.</p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSearch("");
              setCategory("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border bg-card p-5"
              >
                <div className="space-y-3">
                  <Badge variant="outline" className="capitalize">
                    {item.category}
                  </Badge>
                  <p className="text-lg leading-snug font-medium tracking-tight">
                    “{item.text}”
                  </p>
                  {item.author ? (
                    <p className="text-sm text-muted-foreground">
                      — {item.author}
                    </p>
                  ) : null}
                </div>
                <Button asChild className="w-full sm:w-auto">
                  <Link
                    href={studioHref({
                      text: item.text,
                      category: item.category,
                      signedIn,
                    })}
                  >
                    Open in studio
                  </Link>
                </Button>
              </article>
            ))}
          </div>
          <ListPagination
            page={page}
            totalPages={totalPages}
            total={total}
            onPageChange={setPage}
          />
        </>
      )}
    </section>
  );
}
