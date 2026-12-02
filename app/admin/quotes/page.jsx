"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Star } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function AdminQuotesPage() {
  const [quotes, setQuotes] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [search, setSearch] = useState("");

  const load = async () => {
    const [quotesRes, templatesRes] = await Promise.all([
      fetch("/api/prompt?all=1"),
      fetch("/api/admin/templates"),
    ]);
    setQuotes(quotesRes.ok ? await quotesRes.json() : []);
    setTemplates(templatesRes.ok ? await templatesRes.json() : []);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return quotes;
    return quotes.filter(
      (item) =>
        item.prompt?.toLowerCase().includes(q) ||
        item.tag?.toLowerCase().includes(q) ||
        item.creator?.username?.toLowerCase().includes(q)
    );
  }, [quotes, search]);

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
            {filtered.map((quote) => (
              <TableRow key={quote._id}>
                <TableCell className="max-w-xs truncate font-medium">
                  {quote.prompt}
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
    </div>
  );
}
