"use client";

import { useEffect, useMemo, useState } from "react";
import { QuoteCardSkeletonGrid } from "@/components/quote/QuoteCardSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IMAGE_CATEGORIES } from "@/lib/quote-presets";
import { uploadImageFile } from "@lib/client-upload";
import { toast } from "sonner";

const UPLOAD_CATEGORIES = IMAGE_CATEGORIES.filter((c) => c.key !== "all");

export default function AdminImagesPage() {
  const [images, setImages] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("nature");
  const [filterCategory, setFilterCategory] = useState("all");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/images");
      setImages(response.ok ? await response.json() : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (filterCategory === "all") return images;
    return images.filter((img) => (img.category || "general") === filterCategory);
  }, [images, filterCategory]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadImageFile(file, "quote");
      const response = await fetch("/api/admin/images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title || file.name,
          url: uploaded.url,
          alt: title || file.name,
          category,
        }),
      });
      if (!response.ok) throw new Error("Failed to save image");
      setTitle("");
      toast.success("Image added to library");
      load();
    } catch (error) {
      toast.error(error.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (id) => {
    const confirmed = confirm("Delete this library image?");
    if (!confirmed) return;
    const response = await fetch(`/api/admin/images/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      toast.error("Failed to delete");
      return;
    }
    toast.success("Image deleted");
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">
          Image library ({images.length})
        </h2>
        <p className="text-sm text-muted-foreground">
          Upload categorized backgrounds for the quote studio and templates.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload image</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-[1fr_180px_auto] sm:items-end">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Sunset abstract"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {UPLOAD_CATEGORIES.map((c) => (
                  <SelectItem key={c.key} value={c.key}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <label>
            <Button asChild disabled={uploading}>
              <span>{uploading ? "Uploading…" : "Choose file"}</span>
            </Button>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleUpload}
            />
          </label>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-1.5">
        {IMAGE_CATEGORIES.map((c) => (
          <Button
            key={c.key}
            type="button"
            size="sm"
            variant={filterCategory === c.key ? "default" : "outline"}
            onClick={() => setFilterCategory(c.key)}
          >
            {c.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <QuoteCardSkeletonGrid count={8} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((image) => (
            <Card key={image.id} className="overflow-hidden">
              <div className="relative aspect-square bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={image.alt}
                  className="h-full w-full object-cover"
                />
                <Badge
                  variant="secondary"
                  className="absolute right-2 top-2 capitalize"
                >
                  {image.category || "general"}
                </Badge>
              </div>
              <CardContent className="flex flex-col gap-3 p-4">
                <div>
                  <p className="font-medium">{image.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {image.url}
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(image.id)}
                >
                  Delete
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
