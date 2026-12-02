"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PromptCard from "./PromptCard";
import ListPagination from "@/components/ListPagination";
import { QuoteCardSkeletonGrid } from "@/components/quote/QuoteCardSkeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 12;

const Feeds = ({ limit = null }) => {
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchText), 250);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchPosts = async () => {
      setLoading(true);
      const pageSize = limit || PAGE_SIZE;
      const params = new URLSearchParams({
        page: String(limit ? 1 : page),
        pageSize: String(pageSize),
      });
      if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());

      try {
        const response = await fetch(`/api/prompt?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        if (Array.isArray(data)) {
          setPosts(data);
          setTotal(data.length);
          setTotalPages(1);
        } else {
          setPosts(Array.isArray(data.items) ? data.items : []);
          setTotal(Number(data.total) || 0);
          setTotalPages(Number(data.totalPages) || 1);
        }
      } catch (error) {
        if (error.name !== "AbortError") console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
    return () => controller.abort();
  }, [debouncedSearch, page, limit]);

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

      <div className="mt-8">
        {loading ? (
          <QuoteCardSkeletonGrid count={limit || 6} />
        ) : (
          <div className="grid w-full gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {posts.map((post) => (
              <PromptCard
                key={post._id}
                post={post}
                handleTagClick={(tag) => setSearchText(tag)}
              />
            ))}
          </div>
        )}
      </div>

      {!loading && posts.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">
          No matching quotes found.
        </p>
      ) : null}

      {!limit && !loading ? (
        <ListPagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
        />
      ) : null}
    </section>
  );
};

export default Feeds;
