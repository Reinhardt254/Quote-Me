"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PromptCard from "@/components/PromptCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function FavoritesPage() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await fetch("/api/user/bookmarks");
      const data = res.ok ? await res.json() : [];
      setQuotes(Array.isArray(data) ? data : []);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Saved favorites</h2>
          <p className="text-sm text-muted-foreground">
            Community quote posters you bookmarked for inspiration or remixing.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/explore">Browse Explore</Link>
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading favorites…</p>
      ) : quotes.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="font-medium">No favorites yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Click the bookmark icon on any poster in Explore to save it here.
            </p>
            <Button asChild className="mt-4">
              <Link href="/explore">Discover quotes</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {quotes.map((post) => (
            <PromptCard
              key={post._id}
              post={post}
              onBookmarkRemoved={(id) =>
                setQuotes((current) => current.filter((item) => item._id !== id))
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
