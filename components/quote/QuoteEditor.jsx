"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlignCenter,
  AlignLeft,
  Check,
  ClipboardCopy,
  Download,
  ImageOff,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import QuoteCanvas from "@/components/quote/QuoteCanvas";
import { TemplateThumb } from "@/components/quote/TemplatePicker";
import QuoteRichEditor from "@/components/quote/QuoteRichEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  copyQuoteImageToClipboard,
  downloadQuoteImage,
} from "@/lib/download-quote";
import {
  ASPECT_RATIOS,
  DEFAULT_STYLE_CONFIG,
  FONT_PRESETS,
  IMAGE_CATEGORIES,
  normalizeStyleConfig,
  PALETTE_PRESETS,
  TEMPLATE_CATEGORIES,
} from "@/lib/quote-presets";
import { stripHtml } from "@/lib/sanitize-html";
import { signIn, useSession } from "@lib/auth-client";
import { uploadImageFile } from "@lib/client-upload";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const SAMPLE_QUOTES = [
  {
    prompt:
      "The best relationships are built on small, consistent acts of kindness.",
    author: "Quote-Me",
    tag: "love",
  },
  {
    prompt: "Simplicity is the ultimate sophistication in design and in life.",
    author: "Leonardo da Vinci",
    tag: "minimalism",
  },
  {
    prompt:
      "You do not rise to the level of your goals. You fall to the level of your systems.",
    author: "James Clear",
    tag: "habits",
  },
  {
    prompt:
      "Tell me, what is it you plan to do with your one wild and precious life?",
    author: "Mary Oliver",
    tag: "life",
  },
];

export default function QuoteEditor({
  mode = "create",
  quoteId = null,
  initialPost = null,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const isPlayground = mode === "playground";
  const exportRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState("png");
  const [retina, setRetina] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [images, setImages] = useState([]);
  const [assetsLoading, setAssetsLoading] = useState(true);
  const [templateCategory, setTemplateCategory] = useState("all");
  const [imageCategory, setImageCategory] = useState("all");
  const [imageSearch, setImageSearch] = useState("");

  const [post, setPost] = useState({
    prompt:
      initialPost?.prompt ||
      (isPlayground ? SAMPLE_QUOTES[0].prompt : ""),
    author:
      initialPost?.author ||
      (isPlayground ? SAMPLE_QUOTES[0].author : ""),
    tag: initialPost?.tag || (isPlayground ? SAMPLE_QUOTES[0].tag : ""),
    image: initialPost?.image || "",
    templateId: initialPost?.templateId || "",
    aspectRatio: initialPost?.aspectRatio || "1:1",
    status: initialPost?.status || "published",
    styleConfig: normalizeStyleConfig(initialPost?.styleConfig),
    imageFile: null,
  });

  const requestedTemplateSlug = searchParams?.get("template") || "";
  const remixId = searchParams?.get("remix") || "";
  const queryPrompt = searchParams?.get("prompt") || "";
  const queryAuthor = searchParams?.get("author") || "";
  const queryTag = searchParams?.get("tag") || "";

  const blobUrlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const load = async () => {
      setAssetsLoading(true);
      try {
        const requests = [
          fetch("/api/templates"),
          fetch("/api/library"),
          mode === "create" && session?.user
            ? fetch("/api/user/profile")
            : Promise.resolve(null),
          remixId ? fetch(`/api/prompt/${remixId}`) : Promise.resolve(null),
        ];

        const [tplRes, imgRes, profileRes, remixRes] = await Promise.all(requests);
        const tplData = tplRes?.ok ? await tplRes.json() : [];
        const imgData = imgRes?.ok ? await imgRes.json() : [];
        const profileData = profileRes?.ok ? await profileRes.json() : null;
        const remixData = remixRes?.ok ? await remixRes.json() : null;

        const safeTemplates = Array.isArray(tplData) ? tplData : [];
        setTemplates(safeTemplates);
        setImages(Array.isArray(imgData) ? imgData : []);

        setPost((current) => {
          const next = { ...current };

          if (remixData && mode !== "edit") {
            next.prompt = remixData.prompt || next.prompt;
            next.author = remixData.author || "";
            next.tag = remixData.tag || next.tag;
            next.image = remixData.image || next.image;
            next.templateId = remixData.templateId || next.templateId;
            next.aspectRatio = remixData.aspectRatio || "1:1";
            next.styleConfig = normalizeStyleConfig(remixData.styleConfig);
          } else if (mode !== "edit" && (queryPrompt || queryAuthor || queryTag)) {
            if (queryPrompt) next.prompt = queryPrompt;
            if (queryAuthor) next.author = queryAuthor;
            if (queryTag) next.tag = queryTag;
          }

          if (profileData?.brandKit && mode === "create" && !remixData) {
            const bk = profileData.brandKit;
            next.styleConfig = normalizeStyleConfig({
              ...next.styleConfig,
              fontFamily: bk.defaultFont || next.styleConfig.fontFamily,
              palette: bk.defaultPalette || next.styleConfig.palette,
              watermarkText: bk.handle || next.styleConfig.watermarkText,
              showWatermark:
                bk.showWatermark !== undefined
                  ? bk.showWatermark
                  : next.styleConfig.showWatermark,
            });
          }

          if (requestedTemplateSlug) {
            const matched = safeTemplates.find(
              (t) =>
                t.slug === requestedTemplateSlug ||
                t.layoutKey === requestedTemplateSlug ||
                t.id === requestedTemplateSlug
            );
            if (matched) {
              next.templateId = matched.id;
              if (!next.image && matched.defaultImage?.url) {
                next.image = matched.defaultImage.url;
              }
            }
          }

          if (!next.templateId && safeTemplates.length) {
            const preferred =
              safeTemplates.find(
                (t) => t.layoutKey === "brutalist" || t.slug === "brutalist"
              ) || safeTemplates[0];
            next.templateId = preferred.id;
            if (!next.image && preferred.defaultImage?.url) {
              next.image = preferred.defaultImage.url;
            }
          }

          return next;
        });
      } finally {
        setAssetsLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedTemplateSlug, remixId]);

  const selectedTemplate = useMemo(
    () => templates.find((item) => item.id === post.templateId) || null,
    [templates, post.templateId]
  );

  const layoutKey = selectedTemplate?.layoutKey || "brutalist";
  const ratioMeta = ASPECT_RATIOS[post.aspectRatio] || ASPECT_RATIOS["1:1"];

  const filteredTemplates = useMemo(() => {
    if (templateCategory === "all") return templates;
    return templates.filter((t) => t.category === templateCategory);
  }, [templates, templateCategory]);

  const filteredImages = useMemo(() => {
    return images.filter((img) => {
      const catOk =
        imageCategory === "all" || (img.category || "general") === imageCategory;
      const searchOk =
        !imageSearch.trim() ||
        img.title.toLowerCase().includes(imageSearch.trim().toLowerCase());
      return catOk && searchOk;
    });
  }, [images, imageCategory, imageSearch]);

  const updateStyle = (patch) => {
    setPost((current) => ({
      ...current,
      styleConfig: {
        ...current.styleConfig,
        ...patch,
      },
    }));
  };

  const handleTemplateSelect = (template) => {
    setPost((current) => ({
      ...current,
      templateId: template.id,
      image: current.image || template.defaultImage?.url || "",
    }));
  };

  const handleRandomSample = () => {
    const pick =
      SAMPLE_QUOTES[Math.floor(Math.random() * SAMPLE_QUOTES.length)];
    setPost((current) => ({
      ...current,
      prompt: pick.prompt,
      author: pick.author,
      tag: pick.tag,
    }));
  };

  const handleSave = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      if (isPlayground) {
        if (!session?.user) {
          signIn.social({
            provider: "google",
            callbackURL: "/dashboard/quotes/new",
          });
          return;
        }
      }

      if (!stripHtml(post.prompt).trim() || !post.tag.trim()) {
        toast.error("Please add a quote and a tag first");
        return;
      }

      setSubmitting(true);

      try {
        let imageUrl = post.image || null;

        if (post.imageFile) {
          const uploaded = await uploadImageFile(post.imageFile, "quote");
          imageUrl = uploaded.url;
        }

        const payload = {
          prompt: post.prompt,
          author: post.author || "",
          tag: post.tag.replace(/^#/, ""),
          image: imageUrl,
          templateId: post.templateId || null,
          aspectRatio: post.aspectRatio || "1:1",
          styleConfig: post.styleConfig,
          status: post.status || "published",
        };

        const response = await fetch(
          mode === "edit" ? `/api/prompt/${quoteId}` : "/api/prompt/new",
          {
            method: mode === "edit" ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );

        if (!response.ok) {
          throw new Error("Failed to save quote");
        }

        const data = await response.json();
        toast.success(mode === "edit" ? "Quote updated" : "Quote saved to studio");
        router.push(`/dashboard/quotes/${data._id}`);
        router.refresh();
      } catch (error) {
        console.error(error);
        toast.error(error.message || "Failed to save quote");
      } finally {
        setSubmitting(false);
      }
    },
    [isPlayground, mode, post, quoteId, router, session]
  );

  // Ctrl+S / Cmd+S shortcut
  useEffect(() => {
    if (isPlayground) return undefined;
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSave, isPlayground]);

  const handleDelete = async () => {
    if (!quoteId) return;
    const confirmed = confirm("Delete this quote?");
    if (!confirmed) return;

    const response = await fetch(`/api/prompt/${quoteId}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      toast.error("Failed to delete quote");
      return;
    }
    toast.success("Quote deleted");
    router.push("/dashboard/quotes");
  };

  const handleDownload = async () => {
    setExporting(true);
    try {
      await downloadQuoteImage(exportRef.current, {
        filename: `quote-me-${quoteId || layoutKey}`,
        format: exportFormat,
        aspectRatio: post.aspectRatio,
        pixelRatio: retina ? 2 : 1,
        quoteId: quoteId || null,
      });
      toast.success(`Exported ${exportFormat.toUpperCase()} poster`);
    } catch (error) {
      toast.error(error.message || "Download failed");
    } finally {
      setExporting(false);
    }
  };

  const handleCopyImage = async () => {
    setExporting(true);
    try {
      await copyQuoteImageToClipboard(exportRef.current, {
        aspectRatio: post.aspectRatio,
      });
      toast.success("Poster image copied to clipboard");
    } catch (error) {
      toast.error(error.message || "Copy failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
      <form onSubmit={handleSave} className="flex flex-col gap-5">
        <Tabs defaultValue="content" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="template">
              Templates ({templates.length})
            </TabsTrigger>
            <TabsTrigger value="style">Style</TabsTrigger>
            <TabsTrigger value="background">Photos</TabsTrigger>
          </TabsList>

          {/* CONTENT TAB */}
          <TabsContent value="content" className="mt-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <CardTitle>
                  {mode === "edit"
                    ? "Edit quote"
                    : isPlayground
                    ? "Try the quote studio"
                    : "Write your quote"}
                </CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRandomSample}
                >
                  <Sparkles className="size-3.5" />
                  Sample quote
                </Button>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <Label>Quote text</Label>
                    <span className="text-xs text-muted-foreground">
                      {stripHtml(post.prompt).length} chars
                    </span>
                  </div>
                  <QuoteRichEditor
                    value={post.prompt}
                    onChange={(html) => setPost({ ...post, prompt: html })}
                    placeholder="Write something memorable…"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="author">Author / attribution</Label>
                    <Input
                      id="author"
                      value={post.author}
                      onChange={(e) =>
                        setPost({ ...post, author: e.target.value })
                      }
                      placeholder="e.g. Maya Angelou (optional)"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="tag">Topic tag</Label>
                    <Input
                      id="tag"
                      required
                      value={post.tag}
                      onChange={(e) =>
                        setPost({ ...post, tag: e.target.value })
                      }
                      placeholder="love, mindset, life"
                    />
                  </div>
                </div>

                {!isPlayground ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 p-3">
                    <div>
                      <p className="text-sm font-medium">Visibility</p>
                      <p className="text-xs text-muted-foreground">
                        Published quotes appear in Explore and your public profile.
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          post.status === "published" ? "default" : "outline"
                        }
                        onClick={() =>
                          setPost({ ...post, status: "published" })
                        }
                      >
                        Published
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={post.status === "draft" ? "default" : "outline"}
                        onClick={() => setPost({ ...post, status: "draft" })}
                      >
                        Draft
                      </Button>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TEMPLATES TAB */}
          <TabsContent value="template" className="mt-4">
            <Card>
              <CardHeader className="gap-3">
                <CardTitle>Choose a layout</CardTitle>
                <div className="flex flex-wrap gap-1.5">
                  {TEMPLATE_CATEGORIES.map((cat) => (
                    <Button
                      key={cat.key}
                      type="button"
                      size="xs"
                      variant={
                        templateCategory === cat.key ? "default" : "outline"
                      }
                      onClick={() => setTemplateCategory(cat.key)}
                    >
                      {cat.label}
                    </Button>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {assetsLoading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="flex flex-col gap-2 rounded-xl border p-3"
                      >
                        <Skeleton className="aspect-square w-full" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    ))
                  : filteredTemplates.map((template) => (
                      <TemplateThumb
                        key={template.id}
                        layoutKey={template.layoutKey}
                        image={
                          post.image ||
                          template.defaultImage?.url ||
                          ""
                        }
                        name={template.name}
                        category={
                          post.templateId === template.id
                            ? "Active"
                            : template.category
                        }
                        active={post.templateId === template.id}
                        onClick={() => handleTemplateSelect(template)}
                      />
                    ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* STYLE TAB */}
          <TabsContent value="style" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Format, typography & brand style</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                {/* Aspect Ratio */}
                <div className="flex flex-col gap-2">
                  <Label>Canvas format</Label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {Object.values(ASPECT_RATIOS).map((r) => (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() =>
                          setPost({ ...post, aspectRatio: r.key })
                        }
                        className={cn(
                          "cursor-pointer rounded-lg border p-2.5 text-left transition hover:border-primary",
                          post.aspectRatio === r.key
                            ? "border-primary bg-primary/5"
                            : "border-border"
                        )}
                      >
                        <p className="text-xs font-semibold">{r.label}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {r.platform}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Pairing */}
                <div className="flex flex-col gap-2">
                  <Label>Typography</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.values(FONT_PRESETS).map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => updateStyle({ fontFamily: f.key })}
                        className={cn(
                          "cursor-pointer rounded-lg border p-3 text-left transition hover:border-primary",
                          post.styleConfig.fontFamily === f.key
                            ? "border-primary bg-primary/5"
                            : "border-border"
                        )}
                      >
                        <p
                          style={{ fontFamily: f.fontFamily }}
                          className="text-sm font-semibold"
                        >
                          {f.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {f.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Palette */}
                <div className="flex flex-col gap-2">
                  <Label>Color palette</Label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {Object.values(PALETTE_PRESETS).map((p) => {
                      const active = post.styleConfig.palette === p.key;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => updateStyle({ palette: p.key })}
                          className={cn(
                            "flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 text-left transition hover:border-primary",
                            active
                              ? "border-primary bg-primary/5"
                              : "border-border"
                          )}
                        >
                          <span className="flex shrink-0 -space-x-1">
                            <span
                              style={{ backgroundColor: p.accent }}
                              className="size-4 rounded-full ring-1 ring-black/10"
                            />
                            <span
                              style={{ backgroundColor: p.secondary }}
                              className="size-4 rounded-full ring-1 ring-black/10"
                            />
                            <span
                              style={{ backgroundColor: p.highlight }}
                              className="size-4 rounded-full ring-1 ring-black/10"
                            />
                          </span>
                          <span className="truncate text-xs font-medium">
                            {p.label}
                          </span>
                          {active ? (
                            <Check className="ml-auto size-3.5 text-primary" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sliders + alignment */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <Label htmlFor="size-slider">Font size</Label>
                      <span className="text-muted-foreground">
                        {Math.round(post.styleConfig.fontSizeScale * 100)}%
                      </span>
                    </div>
                    <input
                      id="size-slider"
                      type="range"
                      min="0.75"
                      max="1.35"
                      step="0.05"
                      value={post.styleConfig.fontSizeScale}
                      onChange={(e) =>
                        updateStyle({ fontSizeScale: Number(e.target.value) })
                      }
                      className="accent-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <Label htmlFor="image-size-slider">Image size</Label>
                      <span className="text-muted-foreground">
                        {Math.round((post.styleConfig.imageScale || 1.25) * 100)}%
                      </span>
                    </div>
                    <input
                      id="image-size-slider"
                      type="range"
                      min="0.8"
                      max="1.6"
                      step="0.05"
                      value={post.styleConfig.imageScale || 1.25}
                      onChange={(e) =>
                        updateStyle({ imageScale: Number(e.target.value) })
                      }
                      className="accent-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <Label htmlFor="scrim-slider">Photo overlay scrim</Label>
                      <span className="text-muted-foreground">
                        {Math.round(post.styleConfig.scrimOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      id="scrim-slider"
                      type="range"
                      min="0.15"
                      max="0.85"
                      step="0.05"
                      value={post.styleConfig.scrimOpacity}
                      onChange={(e) =>
                        updateStyle({ scrimOpacity: Number(e.target.value) })
                      }
                      className="accent-primary"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label>Text alignment</Label>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          post.styleConfig.align === "left"
                            ? "default"
                            : "outline"
                        }
                        onClick={() => updateStyle({ align: "left" })}
                      >
                        <AlignLeft className="size-4" />
                        Left
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          post.styleConfig.align === "center"
                            ? "default"
                            : "outline"
                        }
                        onClick={() => updateStyle({ align: "center" })}
                      >
                        <AlignCenter className="size-4" />
                        Center
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="watermark">Brand handle / watermark</Label>
                      <Button
                        type="button"
                        size="xs"
                        variant={
                          post.styleConfig.showWatermark ? "default" : "outline"
                        }
                        onClick={() =>
                          updateStyle({
                            showWatermark: !post.styleConfig.showWatermark,
                          })
                        }
                      >
                        {post.styleConfig.showWatermark ? "Visible" : "Hidden"}
                      </Button>
                    </div>
                    <Input
                      id="watermark"
                      value={post.styleConfig.watermarkText}
                      disabled={!post.styleConfig.showWatermark}
                      onChange={(e) =>
                        updateStyle({ watermarkText: e.target.value })
                      }
                      placeholder="@yourhandle"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* BACKGROUND TAB */}
          <TabsContent value="background" className="mt-4">
            <Card>
              <CardHeader className="gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Background photo</CardTitle>
                  {post.image ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (blobUrlRef.current) {
                          URL.revokeObjectURL(blobUrlRef.current);
                          blobUrlRef.current = null;
                        }
                        setPost({ ...post, image: "", imageFile: null });
                      }}
                    >
                      <ImageOff className="size-4" />
                      Remove photo
                    </Button>
                  ) : null}
                </div>

                {!isPlayground ? (
                  <div className="flex flex-col gap-3">
                    <Label htmlFor="upload">Upload custom photo</Label>
                    <Input
                      id="upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (blobUrlRef.current) {
                          URL.revokeObjectURL(blobUrlRef.current);
                          blobUrlRef.current = null;
                        }
                        const preview = file ? URL.createObjectURL(file) : "";
                        if (preview) blobUrlRef.current = preview;
                        setPost((current) => ({
                          ...current,
                          imageFile: file,
                          image: preview || current.image,
                        }));
                      }}
                    />
                    {post.imageFile ||
                    (post.image && post.image.startsWith("blob:")) ? (
                      <div className="overflow-hidden rounded-xl border bg-muted">
                        <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
                          <p className="truncate text-sm font-medium">
                            {post.imageFile?.name || "Uploaded preview"}
                          </p>
                          <Badge variant="secondary">Preview</Badge>
                        </div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.image}
                          alt="Uploaded background preview"
                          className="max-h-56 w-full object-cover"
                        />
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {IMAGE_CATEGORIES.map((cat) => (
                      <Button
                        key={cat.key}
                        type="button"
                        size="xs"
                        variant={
                          imageCategory === cat.key ? "default" : "outline"
                        }
                        onClick={() => setImageCategory(cat.key)}
                      >
                        {cat.label}
                      </Button>
                    ))}
                  </div>
                  <Input
                    value={imageSearch}
                    onChange={(e) => setImageSearch(e.target.value)}
                    placeholder="Filter photos…"
                    className="h-7 max-w-[180px] text-xs"
                  />
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {filteredImages.map((image) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => {
                      if (blobUrlRef.current) {
                        URL.revokeObjectURL(blobUrlRef.current);
                        blobUrlRef.current = null;
                      }
                      setPost({
                        ...post,
                        image: image.url,
                        imageFile: null,
                      });
                    }}
                    className={cn(
                      "group relative aspect-square cursor-pointer overflow-hidden rounded-lg border",
                      post.image === image.url
                        ? "border-primary ring-2 ring-primary/30"
                        : "border-border"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.url}
                      alt={image.alt}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                    <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-2 py-1 text-[10px] font-medium text-white">
                      {image.title}
                    </span>
                  </button>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Bottom primary actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" disabled={submitting} size="lg">
            <Save className="size-4" />
            {isPlayground
              ? session?.user
                ? submitting
                  ? "Saving…"
                  : "Save to dashboard"
                : "Sign in to save"
              : submitting
              ? "Saving…"
              : mode === "edit"
              ? "Save changes"
              : "Publish quote"}
          </Button>
          {mode === "edit" ? (
            <Button
              type="button"
              variant="destructive"
              size="lg"
              onClick={handleDelete}
            >
              <Trash2 className="size-4" />
              Delete
            </Button>
          ) : null}
          {!isPlayground ? (
            <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">
              Tip: Press Ctrl+S to save quickly
            </span>
          ) : null}
        </div>
      </form>

      {/* STICKY LIVE PREVIEW & EXPORT */}
      <div className="xl:sticky xl:top-20 xl:self-start">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-base">Live preview</CardTitle>
              <p className="text-xs text-muted-foreground">
                {selectedTemplate?.name || "Classic"} · {ratioMeta.width}×
                {ratioMeta.height}px
              </p>
            </div>
            <Badge variant="outline">{ratioMeta.key}</Badge>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-center rounded-xl bg-muted/40 p-3">
              <QuoteCanvas
                prompt={post.prompt}
                author={post.author}
                tag={post.tag}
                image={post.image}
                layoutKey={layoutKey}
                aspectRatio={post.aspectRatio}
                styleConfig={post.styleConfig}
                creator={session?.user || null}
                className={cn(
                  "mx-auto",
                  post.aspectRatio === "9:16" ? "max-w-[230px]" : "max-w-sm"
                )}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5 text-xs">
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  size="xs"
                  variant={exportFormat === "png" ? "default" : "ghost"}
                  onClick={() => setExportFormat("png")}
                >
                  PNG
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant={exportFormat === "jpeg" ? "default" : "ghost"}
                  onClick={() => setExportFormat("jpeg")}
                >
                  JPEG
                </Button>
              </div>
              <Button
                type="button"
                size="xs"
                variant={retina ? "secondary" : "outline"}
                onClick={() => setRetina((prev) => !prev)}
              >
                {retina ? "2× Retina HD" : "1× Standard"}
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                onClick={handleDownload}
                disabled={exporting}
              >
                <Download className="size-4" />
                {exporting ? "Rendering…" : `Download ${exportFormat.toUpperCase()}`}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCopyImage}
                disabled={exporting}
              >
                <ClipboardCopy className="size-4" />
                Copy image
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hidden full-res export node */}
      <div
        className="pointer-events-none fixed -left-[9999px] top-0 opacity-0"
        aria-hidden="true"
      >
        <QuoteCanvas
          ref={exportRef}
          prompt={post.prompt}
          author={post.author}
          tag={post.tag}
          image={post.image}
          layoutKey={layoutKey}
          aspectRatio={post.aspectRatio}
          styleConfig={post.styleConfig}
          creator={session?.user || null}
          size="export"
        />
      </div>
    </div>
  );
}
