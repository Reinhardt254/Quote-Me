"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import QuoteCanvas from "@/components/quote/QuoteCanvas";
import { QuoteCardSkeletonGrid } from "@/components/quote/QuoteCardSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LAYOUT_KEYS, TEMPLATE_CATEGORIES } from "@/lib/quote-presets";
import { toast } from "sonner";

const CATEGORIES = TEMPLATE_CATEGORIES.filter((c) => c.key !== "all");

export default function AdminTemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    description: "",
    layoutKey: "brutalist",
    category: "minimal",
    defaultImageId: "none",
  });

  const load = async () => {
    setLoading(true);
    try {
      const [templatesRes, imagesRes] = await Promise.all([
        fetch("/api/admin/templates"),
        fetch("/api/admin/images"),
      ]);
      setTemplates(templatesRes.ok ? await templatesRes.json() : []);
      setImages(imagesRes.ok ? await imagesRes.json() : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveTemplate = async (template, patch) => {
    const response = await fetch(`/api/admin/templates/${template.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!response.ok) {
      toast.error("Failed to update template");
      return;
    }
    toast.success("Template saved");
    load();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    setCreating(true);
    try {
      const response = await fetch("/api/admin/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: draft.name.trim(),
          description: draft.description.trim(),
          layoutKey: draft.layoutKey,
          category: draft.category,
          defaultImageId:
            draft.defaultImageId === "none" ? null : draft.defaultImageId,
          sortOrder: templates.length + 1,
        }),
      });
      if (!response.ok) throw new Error("Failed to create template");
      setDraft({
        name: "",
        description: "",
        layoutKey: "brutalist",
        category: "minimal",
        defaultImageId: "none",
      });
      setOpenCreate(false);
      toast.success("Template created");
      load();
    } catch (error) {
      toast.error(error.message || "Create failed");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this template?")) return;
    const response = await fetch(`/api/admin/templates/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      toast.error("Failed to delete template");
      return;
    }
    toast.success("Template deleted");
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">
            Templates ({templates.length})
          </h2>
          <p className="text-sm text-muted-foreground">
            Create new presets, categorize layouts, set default photos, or toggle
            visibility.
          </p>
        </div>

        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogTrigger render={<Button />}>
            <Plus className="size-4" />
            New template
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create template</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="tpl-name">Name</Label>
                <Input
                  id="tpl-name"
                  required
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="Midnight Glass"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="tpl-desc">Description</Label>
                <Input
                  id="tpl-desc"
                  value={draft.description}
                  onChange={(e) =>
                    setDraft({ ...draft, description: e.target.value })
                  }
                  placeholder="Short description for creators"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label>Layout</Label>
                  <Select
                    value={draft.layoutKey}
                    onValueChange={(layoutKey) =>
                      setDraft({ ...draft, layoutKey })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LAYOUT_KEYS.map((layout) => (
                        <SelectItem key={layout} value={layout}>
                          {layout}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>Category</Label>
                  <Select
                    value={draft.category}
                    onValueChange={(category) =>
                      setDraft({ ...draft, category })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c.key} value={c.key}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Default image</Label>
                <Select
                  value={draft.defaultImageId}
                  onValueChange={(defaultImageId) =>
                    setDraft({ ...draft, defaultImageId })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Default image" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {images.map((img) => (
                      <SelectItem key={img.id} value={img.id}>
                        {img.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" disabled={creating}>
                {creating ? "Creating…" : "Create template"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <QuoteCardSkeletonGrid count={4} />
      ) : (
      <div className="grid gap-5 xl:grid-cols-2">
        {templates.map((template) => (
          <Card key={template.id}>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">{template.name}</CardTitle>
                <Badge variant="outline" className="capitalize">
                  {template.category}
                </Badge>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => handleDelete(template.id)}
                aria-label="Delete template"
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-[170px_1fr]">
              <QuoteCanvas
                prompt="Small acts build big trust."
                author="Quote-Me"
                tag="love"
                image={template.defaultImage?.url || ""}
                layoutKey={template.layoutKey}
                className="mx-auto max-w-[170px]"
              />

              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <Label>Name</Label>
                  <Input
                    defaultValue={template.name}
                    onBlur={(e) => {
                      if (e.target.value !== template.name) {
                        saveTemplate(template, { name: e.target.value });
                      }
                    }}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label>Description</Label>
                  <Input
                    defaultValue={template.description}
                    onBlur={(e) => {
                      if (e.target.value !== template.description) {
                        saveTemplate(template, { description: e.target.value });
                      }
                    }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <Label>Layout</Label>
                    <Select
                      value={template.layoutKey}
                      onValueChange={(layoutKey) =>
                        saveTemplate(template, { layoutKey })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LAYOUT_KEYS.map((layout) => (
                          <SelectItem key={layout} value={layout}>
                            {layout}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label>Category</Label>
                    <Select
                      value={template.category || "minimal"}
                      onValueChange={(category) =>
                        saveTemplate(template, { category })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => (
                          <SelectItem key={c.key} value={c.key}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <Label>Default image</Label>
                  <Select
                    value={template.defaultImageId || "none"}
                    onValueChange={(value) =>
                      saveTemplate(template, {
                        defaultImageId: value === "none" ? null : value,
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Default image" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {images.map((image) => (
                        <SelectItem key={image.id} value={image.id}>
                          {image.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between rounded-lg border p-2.5">
                  <span className="text-sm font-medium">Visible in studio</span>
                  <Button
                    type="button"
                    variant={template.active ? "default" : "outline"}
                    size="xs"
                    onClick={() =>
                      saveTemplate(template, { active: !template.active })
                    }
                  >
                    {template.active ? "Active" : "Hidden"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      )}
    </div>
  );
}
