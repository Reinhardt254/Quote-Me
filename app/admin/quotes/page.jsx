"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Star } from "lucide-react";
import ListPagination from "@/components/ListPagination";
import { TableRowSkeleton } from "@/components/quote/QuoteCardSkeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { stripHtml } from "@/lib/sanitize-html";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;

export default function AdminQuotesPage() {
  const [quotes, setQuotes] = useState([]);
  const [templates, setTemplates] = useState([]);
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
  }, [debouncedSearch]);

  useEffect(() => {
    fetch("/api/admin/templates")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setTemplates(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const load = async (signal) => {
    setLoading(true);
    const params = new URLSearchParams({
      all: "1",
      page: String(page),
      pageSize: String(PAGE_SIZE),
    });
    if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());

    try {
      const quotesRes = await fetch(`/api/prompt?${params.toString()}`, {
        signal,
      });
      if (!quotesRes.ok) return;
      const data = await quotesRes.json();
      if (Array.isArray(data)) {
        setQuotes(data);
        setTotal(data.length);
        setTotalPages(1);
      } else {
        setQuotes(Array.isArray(data.items) ? data.items : []);
        setTotal(Number(data.total) || 0);
        setTotalPages(Number(data.totalPages) || 1);
      }
    } catch (error) {
      if (error.name !== "AbortError") console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [page, debouncedSearch]);

  const patchQuote = async (quoteId, patch, message) => {
    const response = await fetch(`/api/prompt/${quoteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });

    if (!response.ok) {
      toast.error("Failed to update quote");
      return;
    }
    toast.success(message);
    load();
  };

  const handleDelete = async (id) => {
    const confirmed = confirm("Delete this quote?");
    if (!confirmed) return;
    const response = await fetch(`/api/prompt/${id}`, { method: "DELETE" });
    if (!response.ok) {
      toast.error("Failed to delete");
      return;
    }
    toast.success("Deleted");
    load();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">All quotes</h2>
          <p className="text-sm text-muted-foreground">
            Feature Quote of the Day, moderate visibility, reassign templates,
            or edit any quote.
          </p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter quotes…"
            className="pl-9"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quote</TableHead>
              <TableHead>Creator</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Template</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <TableRowSkeleton key={i} cols={5} />
                ))
              : quotes.map((quote) => (
                  <TableRow key={quote._id}>
                    <TableCell className="max-w-xs truncate font-medium">
                      {stripHtml(quote.prompt)}
                    </TableCell>
                    <TableCell>
                      {quote.creator?.username || quote.creator?.email}
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        size="xs"
                        variant={
                          quote.status === "published" ? "secondary" : "outline"
                        }
                        onClick={() =>
                          patchQuote(
                            quote._id,
                            {
                              status:
                                quote.status === "published"
                                  ? "draft"
                                  : "published",
                            },
                            quote.status === "published"
                              ? "Moved to draft"
                              : "Published"
                          )
                        }
                      >
                        {quote.status === "published" ? "Published" : "Draft"}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={quote.templateId || "none"}
                        onValueChange={(value) =>
                          patchQuote(
                            quote._id,
                            { templateId: value === "none" ? null : value },
                            "Template updated"
                          )
                        }
                      >
                        <SelectTrigger className="w-[160px]">
                          <SelectValue placeholder="Template" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          {templates.map((template) => (
                            <SelectItem key={template.id} value={template.id}>
                              {template.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="space-x-1.5 whitespace-nowrap text-right">
                      <Button
                        size="sm"
                        variant={quote.featured ? "default" : "outline"}
                        onClick={() =>
                          patchQuote(
                            quote._id,
                            { featured: !quote.featured },
                            quote.featured ? "Unfeatured" : "Pinned as Featured"
                          )
                        }
                        title="Pin as Featured Quote of the Day"
                      >
                        <Star
                          className={cn(
                            "size-3.5",
                            quote.featured && "fill-current"
                          )}
                        />
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/quotes/${quote._id}`}>Edit</Link>
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(quote._id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>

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
