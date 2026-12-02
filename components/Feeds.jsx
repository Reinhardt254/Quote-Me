"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PromptCard from "./PromptCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const Feeds = ({ limit = null }) => {
  const [searchText, setSearchText] = useState("");
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      const response = await fetch("/api/prompt");
      if (!response.ok) return;
      const data = await response.json();
      setPosts(Array.isArray(data) ? data : []);
    };

    fetchPosts();
  }, []);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = !q
      ? posts
      : posts.filter((post) => {
          return (
            post.prompt?.toLowerCase().includes(q) ||
            post.author?.toLowerCase().includes(q) ||
            post.tag?.toLowerCase().includes(q) ||
            post.creator?.username?.toLowerCase().includes(q)
          );
        });
    return limit ? list.slice(0, limit) : list;
  }, [posts, searchText, limit]);

  return (
    <section id="feed" className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Community posters
          </h2>
          <p className="mt-1 text-muted-foreground">
            Discover, like, remix, and download posters created with Quote-Me.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/explore">
            Explore full feed
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      <form
        className="relative w-full max-w-xl"
        onSubmit={(e) => e.preventDefault()}
      >
        <Input
          type="text"
          placeholder="Search quotes, tags, or creators…"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="h-11"
        />
      </form>

      <div className="mt-8 grid w-full gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((post) => (
          <PromptCard
            key={post._id}
            post={post}
            handleTagClick={(tag) => setSearchText(tag)}
          />
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">
          No matching quotes found.
        </p>
      ) : null}
    </section>
  );
};

export default Feeds;
