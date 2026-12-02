"use client";

import { useEffect, useState } from "react";
import { FolderKanban, Plus, Trash2, X } from "lucide-react";
import PromptCard from "@/components/PromptCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function CollectionsPage() {
  const [collections, setCollections] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const loadList = async () => {
    const res = await fetch("/api/collections");
    const data = res.ok ? await res.json() : [];
    const safe = Array.isArray(data) ? data : [];
    setCollections(safe);
    if (!selectedId && safe[0]) {
      setSelectedId(safe[0].id);
    }
  };

  useEffect(() => {
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setSelectedDetail(null);
      return;
    }
    const loadDetail = async () => {
      const res = await fetch(`/api/collections/${selectedId}`);
      if (!res.ok) {
        setSelectedDetail(null);
        return;
      }
      setSelectedDetail(await res.json());
    };
    loadDetail();
  }, [selectedId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      if (!res.ok) throw new Error("Failed to create collection");
      const created = await res.json();
      setName("");
      setDescription("");
      setSelectedId(created.id);
      toast.success("Collection created");
      loadList();
    } catch (error) {
      toast.error(error.message || "Error creating collection");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteCollection = async (id) => {
    if (!confirm("Delete this collection? Quotes themselves won't be deleted.")) {
      return;
    }
    const res = await fetch(`/api/collections/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete");
      return;
    }
    toast.success("Collection deleted");
    if (selectedId === id) {
      setSelectedId(null);
      setSelectedDetail(null);
    }
    loadList();
  };

  const handleRemoveQuote = async (quoteId) => {
    if (!selectedId) return;
    const res = await fetch(
      `/api/collections/${selectedId}/quotes?quoteId=${encodeURIComponent(quoteId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) return;
    toast.success("Removed from collection");
    setSelectedDetail((current) =>
      current
        ? {
            ...current,
            quotes: current.quotes.filter((q) => q._id !== quoteId),
          }
        : null
    );
    loadList();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Collections</h2>
        <p className="text-sm text-muted-foreground">
          Group quote posters into campaign folders, themes, or client packs.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">New collection</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleCreate}
            className="grid gap-3 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="col-name">Name</Label>
              <Input
                id="col-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Instagram Batch"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="col-desc">Description</Label>
              <Input
                id="col-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional note…"
              />
            </div>
            <Button type="submit" disabled={creating}>
              <Plus className="size-4" />
              Create
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="flex flex-col gap-2">
          {collections.map((col) => (
            <div
              key={col.id}
              onClick={() => setSelectedId(col.id)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-3.5 transition hover:border-primary",
                selectedId === col.id
                  ? "border-primary bg-primary/5"
                  : "bg-card"
              )}
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{col.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {col.quoteCount} posters
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteCollection(col.id);
                }}
                aria-label="Delete collection"
              >
                <Trash2 className="size-3.5 text-destructive" />
              </Button>
            </div>
          ))}
          {collections.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No collections yet. Create one above, then add quotes from My
              Quotes.
            </p>
          ) : null}
        </div>

        <div>
          {selectedDetail ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 text-xl font-semibold">
                    <FolderKanban className="size-5 text-primary" />
                    {selectedDetail.name}
                  </h3>
                  {selectedDetail.description ? (
                    <p className="text-sm text-muted-foreground">
                      {selectedDetail.description}
                    </p>
                  ) : null}
                </div>
                <Badge variant="secondary">
                  {selectedDetail.quotes.length} items
                </Badge>
              </div>

              {selectedDetail.quotes.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-sm text-muted-foreground">
                    This collection is empty. Open <strong>My quotes</strong>{" "}
                    and use the “Add to folder” picker on any quote card.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {selectedDetail.quotes.map((post) => (
                    <PromptCard
                      key={post._id}
                      post={post}
                      extraActions={
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveQuote(post._id)}
                        >
                          <X className="size-3.5" />
                          Remove
                        </Button>
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Select a collection to inspect its posters.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
