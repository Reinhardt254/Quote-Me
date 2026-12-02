"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolderPlus, Search } from "lucide-react";
import PromptCard from "@/components/PromptCard";
import ListPagination from "@/components/ListPagination";
import { QuoteCardSkeletonGrid } from "@/components/quote/QuoteCardSkeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSession } from "@lib/auth-client";
import { toast } from "sonner";

const PAGE_SIZE = 12;

export default function MyQuotesPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const [posts, setPosts] = useState([]);
  const [collections, setCollections] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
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
  }, [statusFilter, debouncedSearch]);

  useEffect(() => {
    if (!userId) return;
    fetch("/api/collections")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setCollections(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(PAGE_SIZE),
      });
      if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      try {
        const postsRes = await fetch(
          `/api/users/${userId}/posts?${params.toString()}`,
          { signal: controller.signal }
        );
        if (!postsRes.ok) return;
        const data = await postsRes.json();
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
    load();
    return () => controller.abort();
  }, [userId, page, debouncedSearch, statusFilter]);

  const handleDelete = async (post) => {
    const confirmed = confirm("Delete this quote?");
    if (!confirmed) return;
    const response = await fetch(`/api/prompt/${post._id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      toast.error("Failed to delete");
      return;
    }
    setPosts((current) => current.filter((item) => item._id !== post._id));
    toast.success("Quote deleted");
  };

  const handleDuplicate = async (post) => {
    const response = await fetch(`/api/prompt/${post._id}/duplicate`, {
      method: "POST",
    });
    if (!response.ok) {
      toast.error("Failed to duplicate");
      return;
    }
    const cloned = await response.json();
    setPosts((current) => [cloned, ...current]);
    toast.success("Quote duplicated as draft");
  };

  const handleAddToCollection = async (quoteId, collectionId) => {
    if (!collectionId || collectionId === "pick") return;
    const response = await fetch(`/api/collections/${collectionId}/quotes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quoteId }),
    });
    if (!response.ok) {
      toast.error("Could not add to collection");
      return;
    }
    toast.success("Added to collection");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">My quotes</h2>
          <p className="text-sm text-muted-foreground">
            Filter published posters and drafts, duplicate, or organize into
            collections.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/quotes/new">New quote</Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter your quotes…"
            className="pl-9"
          />
        </div>
        <div className="flex gap-1.5">
          {["all", "published", "draft"].map((st) => (
            <Button
              key={st}
              type="button"
              size="sm"
              variant={statusFilter === st ? "default" : "outline"}
              onClick={() => setStatusFilter(st)}
              className="capitalize"
            >
              {st}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <QuoteCardSkeletonGrid count={6} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <PromptCard
              key={post._id}
              post={post}
              handleEdit={() => router.push(`/dashboard/quotes/${post._id}`)}
              handleDelete={handleDelete}
              handleDuplicate={handleDuplicate}
              extraActions={
                collections.length > 0 ? (
                  <Select
                    value="pick"
                    onValueChange={(colId) =>
                      handleAddToCollection(post._id, colId)
                    }
                  >
                    <SelectTrigger className="h-7 w-[140px] text-xs">
                      <FolderPlus className="size-3.5" />
                      <SelectValue placeholder="Add to folder" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pick" disabled>
                        Add to folder
                      </SelectItem>
                      {collections.map((col) => (
                        <SelectItem key={col.id} value={col.id}>
                          {col.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : null
              }
            />
          ))}
        </div>
      )}

      {!loading && posts.length === 0 ? (
        <p className="text-sm text-muted-foreground">No quotes to show.</p>
      ) : null}

      {!loading ? (
        <ListPagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}
