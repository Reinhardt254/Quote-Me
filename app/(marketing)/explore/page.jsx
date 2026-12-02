"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Flame, Search, Sparkles } from "lucide-react";
import PromptCard from "@/components/PromptCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ExplorePage() {
  const [posts, setPosts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("all");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setTemplates(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (selectedTag) params.set("tag", selectedTag);
      if (selectedTemplateId !== "all") {
        params.set("templateId", selectedTemplateId);
      }
      if (sort) params.set("sort", sort);

      try {
        const response = await fetch(`/api/prompt?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        setPosts(Array.isArray(data) ? data : []);
      } catch (error) {
        if (error.name !== "AbortError") console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [search, selectedTag, selectedTemplateId, sort]);

  const popularTags = useMemo(() => {
    const counts = new Map();
    for (const post of posts) {
      const t = (post.tag || "").replace(/^#/, "").trim().toLowerCase();
      if (!t) continue;
      counts.set(t, (counts.get(t) || 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);
  }, [posts]);

  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-10">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <Badge variant="secondary" className="w-fit gap-1.5">
            <Flame className="size-3.5" />
            Community feed
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight">
            Explore quote posters
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Filter by topic, layout, or popularity. Like your favorites, save
            for later, or remix any poster into your own style.
          </p>
        </div>

        <Button asChild>
          <Link href="/playground">
            <Sparkles className="size-4" />
            Create poster
          </Link>
        </Button>
      </div>

      {/* FILTER BAR */}
      <div className="mb-6 grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-[1fr_200px_180px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search quotes, authors, tags, creators…"
            className="pl-9"
          />
        </div>

        <Select
          value={selectedTemplateId}
          onValueChange={(val) => setSelectedTemplateId(val || "all")}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All templates" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All templates</SelectItem>
            {templates.map((tpl) => (
              <SelectItem key={tpl.id} value={tpl.id}>
                {tpl.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={(val) => setSort(val || "newest")}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="liked">Most liked</SelectItem>
            <SelectItem value="downloaded">Most downloaded</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* TAG PILLS */}
      {popularTags.length > 0 || selectedTag ? (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="xs"
            variant={!selectedTag ? "default" : "outline"}
            onClick={() => setSelectedTag("")}
          >
            All topics
          </Button>
          {popularTags.map((tag) => (
            <Button
              key={tag}
              type="button"
              size="xs"
              variant={selectedTag === tag ? "default" : "outline"}
              onClick={() =>
                setSelectedTag((current) => (current === tag ? "" : tag))
              }
            >
              #{tag}
            </Button>
          ))}
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading posters…</p>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border bg-card p-10 text-center">
          <p className="font-medium">No quotes matched your filters.</p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSearch("");
              setSelectedTag("");
              setSelectedTemplateId("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <PromptCard
              key={post._id}
              post={post}
              handleTagClick={(t) =>
                setSelectedTag(t.replace(/^#/, "").trim().toLowerCase())
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
