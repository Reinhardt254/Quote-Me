"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import PromptCard from "@/components/PromptCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PublicCreatorPage() {
  const params = useParams();
  const username = params?.username;
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!username) return;
    const load = async () => {
      const response = await fetch(
        `/api/users/by-username/${encodeURIComponent(username)}`
      );
      if (!response.ok) {
        setNotFound(true);
        return;
      }
      setData(await response.json());
    };
    load();
  }, [username]);

  if (notFound) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-3xl font-bold">Creator not found</h1>
        <p className="mt-2 text-muted-foreground">
          No Quote-Me profile exists for @{username}.
        </p>
        <Button asChild className="mt-6">
          <Link href="/explore">Explore community</Link>
        </Button>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-16 text-muted-foreground">
        Loading creator profile…
      </section>
    );
  }

  const { creator, stats, quotes } = data;

  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-10">
      <Card className="mb-10">
        <CardContent className="flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-center gap-4">
            {creator.image ? (
              <Image
                src={creator.image}
                alt={creator.name}
                width={76}
                height={76}
                className="size-19 rounded-full object-cover ring-2 ring-primary/20"
              />
            ) : (
              <div className="flex size-19 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                {(creator.username || creator.name || "Q")
                  .slice(0, 1)
                  .toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{creator.name}</h1>
                <Badge variant="secondary">@{creator.username}</Badge>
              </div>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                {creator.bio || "Creator on Quote-Me Studio."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-2xl font-bold">{stats.quotes}</p>
              <p className="text-xs text-muted-foreground">Posters</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.likes}</p>
              <p className="text-xs text-muted-foreground">Likes</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.downloads}</p>
              <p className="text-xs text-muted-foreground">Downloads</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <h2 className="mb-6 text-2xl font-bold">Published posters</h2>

      {quotes.length === 0 ? (
        <p className="text-muted-foreground">No published posters yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {quotes.map((post) => (
            <PromptCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}
