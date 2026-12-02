"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  ClipboardCopy,
  Copy,
  Download,
  Heart,
  Share2,
  Sparkles,
} from "lucide-react";
import QuoteCanvas from "@/components/quote/QuoteCanvas";
import PromptCard from "@/components/PromptCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  copyQuoteImageToClipboard,
  downloadQuoteImage,
} from "@/lib/download-quote";
import { useSession } from "@lib/auth-client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function QuoteDetailPage() {
  const params = useParams();
  const id = params?.id;
  const { data: session } = useSession();
  const exportRef = useRef(null);

  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      const response = await fetch(`/api/prompt/${id}`);
      if (!response.ok) {
        setNotFound(true);
        return;
      }
      const data = await response.json();
      setPost(data);

      if (data.tag) {
        const relRes = await fetch(
          `/api/prompt?tag=${encodeURIComponent(data.tag)}`
        );
        if (relRes.ok) {
          const relData = await relRes.json();
          setRelated(
            (Array.isArray(relData) ? relData : [])
              .filter((item) => item._id !== data._id)
              .slice(0, 3)
          );
        }
      }
    };
    load();
  }, [id]);

  if (notFound) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-3xl font-bold">Quote not found</h1>
        <p className="mt-2 text-muted-foreground">
          This poster may have been deleted or set to draft.
        </p>
        <Button asChild className="mt-6">
          <Link href="/explore">Back to Explore</Link>
        </Button>
      </section>
    );
  }

  if (!post) {
    return (
      <section className="mx-auto max-w-5xl px-6 py-16 text-muted-foreground">
        Loading quote poster…
      </section>
    );
  }

  const creatorHandle = post.creator?.username || "creator";
  const layoutKey = post.template?.layoutKey || "brutalist";
  const aspectRatio = post.aspectRatio || "1:1";

  const handleDownload = async (format) => {
    setBusy(true);
    try {
      await downloadQuoteImage(exportRef.current, {
        filename: `quote-me-${post._id}`,
        format,
        aspectRatio,
        quoteId: post._id,
      });
      setPost((p) => ({ ...p, downloads: (p.downloads || 0) + 1 }));
      toast.success(`Downloaded ${format.toUpperCase()}`);
    } catch (error) {
      toast.error(error.message || "Export failed");
    } finally {
      setBusy(false);
    }
  };

  const handleCopyImage = async () => {
    setBusy(true);
    try {
      await copyQuoteImageToClipboard(exportRef.current, { aspectRatio });
      toast.success("Poster image copied");
    } catch (error) {
      toast.error(error.message || "Copy failed");
    } finally {
      setBusy(false);
    }
  };

  const handleLike = async () => {
    if (!session?.user) {
      toast.info("Sign in with Google to like quotes");
      return;
    }
    const res = await fetch(`/api/prompt/${post._id}/like`, { method: "POST" });
    if (!res.ok) return;
    const data = await res.json();
    setPost((p) => ({
      ...p,
      liked: data.liked,
      likesCount: data.likesCount,
    }));
  };

  const handleBookmark = async () => {
    if (!session?.user) {
      toast.info("Sign in with Google to save favorites");
      return;
    }
    const res = await fetch(`/api/prompt/${post._id}/bookmark`, {
      method: "POST",
    });
    if (!res.ok) return;
    const data = await res.json();
    setPost((p) => ({ ...p, bookmarked: data.bookmarked }));
    toast.success(data.bookmarked ? "Saved to favorites" : "Removed");
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Permalink copied to clipboard");
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-10">
      <Button asChild variant="ghost" size="sm" className="mb-6">
        <Link href="/explore">
          <ArrowLeft className="size-4" />
          Back to Explore
        </Link>
      </Button>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,460px)_1fr]">
        <div className="flex items-center justify-center rounded-2xl border bg-muted/30 p-4">
          <QuoteCanvas
            prompt={post.prompt}
            author={post.author}
            tag={post.tag}
            image={post.image || ""}
            layoutKey={layoutKey}
            aspectRatio={aspectRatio}
            styleConfig={post.styleConfig}
            creator={post.creator}
            className="mx-auto"
          />
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">#{post.tag?.replace(/^#/, "")}</Badge>
            <Badge variant="outline">
              {post.template?.name || "Classic"} · {aspectRatio}
            </Badge>
            {post.featured ? <Badge>Featured</Badge> : null}
          </div>

          <div>
            <blockquote className="text-2xl font-bold leading-snug sm:text-3xl">
              “{post.prompt}”
            </blockquote>
            {post.author ? (
              <p className="mt-2 text-base font-medium text-muted-foreground">
                — {post.author}
              </p>
            ) : null}
          </div>

          <Card>
            <CardContent className="flex items-center justify-between gap-4 p-4">
              <Link
                href={`/u/${encodeURIComponent(creatorHandle)}`}
                className="flex items-center gap-3"
              >
                {post.creator?.image ? (
                  <Image
                    src={post.creator.image}
                    alt={creatorHandle}
                    width={44}
                    height={44}
                    className="size-11 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex size-11 items-center justify-center rounded-full bg-muted font-semibold">
                    {creatorHandle.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-semibold hover:underline">
                    {post.creator?.name || creatorHandle}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    @{creatorHandle}
                  </p>
                </div>
              </Link>
              <Button asChild variant="outline" size="sm">
                <Link href={`/u/${encodeURIComponent(creatorHandle)}`}>
                  View profile
                </Link>
              </Button>
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-2">
            <Button onClick={() => handleDownload("png")} disabled={busy}>
              <Download className="size-4" />
              Download PNG ({post.downloads || 0})
            </Button>
            <Button
              variant="outline"
              onClick={() => handleDownload("jpeg")}
              disabled={busy}
            >
              Download JPEG
            </Button>
            <Button variant="outline" onClick={handleCopyImage} disabled={busy}>
              <ClipboardCopy className="size-4" />
              Copy image
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 border-t pt-4">
            <Button
              variant={post.liked ? "default" : "outline"}
              size="sm"
              onClick={handleLike}
            >
              <Heart className={cn("size-4", post.liked && "fill-current")} />
              Like ({post.likesCount || 0})
            </Button>
            <Button
              variant={post.bookmarked ? "secondary" : "outline"}
              size="sm"
              onClick={handleBookmark}
            >
              <Bookmark
                className={cn("size-4", post.bookmarked && "fill-current")}
              />
              {post.bookmarked ? "Saved" : "Save"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(
                  post.author ? `${post.prompt} — ${post.author}` : post.prompt
                );
                toast.success("Quote text copied");
              }}
            >
              <Copy className="size-4" />
              Copy text
            </Button>
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="size-4" />
              Share link
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link
                href={
                  session?.user
                    ? `/dashboard/quotes/new?remix=${post._id}`
                    : `/playground?remix=${post._id}`
                }
              >
                <Sparkles className="size-4" />
                Remix template
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Hidden export node */}
      <div
        className="pointer-events-none fixed -left-[9999px] top-0 opacity-0"
        aria-hidden="true"
      >
        <QuoteCanvas
          ref={exportRef}
          prompt={post.prompt}
          author={post.author}
          tag={post.tag}
          image={post.image || ""}
          layoutKey={layoutKey}
          aspectRatio={aspectRatio}
          styleConfig={post.styleConfig}
          creator={post.creator}
          size="export"
        />
      </div>

      {related.length > 0 ? (
        <div className="mt-16 border-t pt-12">
          <h2 className="mb-6 text-2xl font-bold">
            More in #{post.tag?.replace(/^#/, "")}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <PromptCard key={item._id} post={item} />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
