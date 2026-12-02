"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  Bookmark,
  Copy,
  Download,
  ExternalLink,
  Heart,
  Sparkles,
  Check,
} from "lucide-react";
import { useSession } from "@lib/auth-client";
import QuoteCanvas from "@/components/quote/QuoteCanvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { downloadQuoteImage } from "@/lib/download-quote";
import { stripHtml } from "@/lib/sanitize-html";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const PromptCard = ({
  post,
  handleTagClick,
  handleEdit,
  handleDelete,
  handleDuplicate,
  onBookmarkRemoved,
  extraActions,
}) => {
  const { data: session } = useSession();
  const pathName = usePathname();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [liked, setLiked] = useState(Boolean(post.liked));
  const [likesCount, setLikesCount] = useState(Number(post.likesCount || 0));
  const [bookmarked, setBookmarked] = useState(Boolean(post.bookmarked));
  const [downloadsCount, setDownloadsCount] = useState(
    Number(post.downloads || 0)
  );
  const exportRef = useRef(null);

  const creator = post.creator;
  const layoutKey = post.template?.layoutKey || "brutalist";
  const aspectRatio = post.aspectRatio || "1:1";
  const canManage =
    session?.user?.id === String(creator?._id) &&
    (pathName === "/profile" || pathName?.startsWith("/dashboard"));

  const handleCopy = () => {
    setCopied(true);
    const plain = stripHtml(post.prompt);
    navigator.clipboard.writeText(
      post.author ? `${plain} — ${post.author}` : plain
    );
    toast.success("Quote text copied");
    setTimeout(() => setCopied(false), 1200);
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadQuoteImage(exportRef.current, {
        filename: `quote-me-${post._id}`,
        format: "png",
        aspectRatio,
        quoteId: post._id,
      });
      setDownloadsCount((c) => c + 1);
      toast.success("Quote poster downloaded");
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to download image");
    } finally {
      setDownloading(false);
    }
  };

  const handleLike = async () => {
    if (!session?.user) {
      toast.info("Sign in with Google to like quotes");
      return;
    }
    const response = await fetch(`/api/prompt/${post._id}/like`, {
      method: "POST",
    });
    if (!response.ok) return;
    const data = await response.json();
    setLiked(Boolean(data.liked));
    setLikesCount(Number(data.likesCount || 0));
  };

  const handleBookmark = async () => {
    if (!session?.user) {
      toast.info("Sign in with Google to bookmark quotes");
      return;
    }
    const response = await fetch(`/api/prompt/${post._id}/bookmark`, {
      method: "POST",
    });
    if (!response.ok) return;
    const data = await response.json();
    setBookmarked(Boolean(data.bookmarked));
    toast.success(data.bookmarked ? "Saved to favorites" : "Removed from favorites");
    if (!data.bookmarked && onBookmarkRemoved) {
      onBookmarkRemoved(post._id);
    }
  };

  const creatorHandle = creator?.username || "creator";

  return (
    <Card className="flex flex-col overflow-hidden transition hover:shadow-md">
      <CardContent className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/u/${encodeURIComponent(creatorHandle)}`}
            className="flex min-w-0 flex-1 items-center gap-3"
          >
            {creator?.image ? (
              <Image
                src={creator.image}
                alt={creatorHandle}
                width={38}
                height={38}
                className="size-9 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                {creatorHandle.slice(0, 1).toUpperCase()}
              </div>
            )}

            <div className="min-w-0 flex flex-col">
              <h3 className="truncate text-sm font-semibold text-foreground hover:underline">
                {creatorHandle}
              </h3>
              <p className="truncate text-xs text-muted-foreground">
                {post.template?.name || "Classic"} · {aspectRatio}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-1">
            {post.status === "draft" ? (
              <Badge variant="outline" className="text-[11px]">
                Draft
              </Badge>
            ) : null}
            {post.featured ? (
              <Badge variant="secondary" className="text-[11px]">
                Featured
              </Badge>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleCopy}
              aria-label="Copy quote"
            >
              {copied ? (
                <Check className="size-3.5 text-secondary" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </Button>
          </div>
        </div>

        <Link href={`/quotes/${post._id}`} className="block">
          <QuoteCanvas
            prompt={post.prompt}
            author={post.author}
            tag={post.tag}
            image={post.image || ""}
            layoutKey={layoutKey}
            aspectRatio={aspectRatio}
            styleConfig={post.styleConfig}
            creator={creator}
            className="mx-auto max-w-none"
          />
        </Link>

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
            creator={creator}
            size="export"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            className="cursor-pointer text-sm font-medium text-primary hover:underline"
            onClick={() => handleTagClick && handleTagClick(post.tag)}
          >
            #{post.tag?.replace(/^#/, "")}
          </button>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleLike}
              className={cn(liked && "text-primary")}
            >
              <Heart className={cn("size-3.5", liked && "fill-current")} />
              <span>{likesCount}</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleBookmark}
              className={cn(bookmarked && "text-primary")}
              aria-label="Bookmark quote"
            >
              <Bookmark
                className={cn("size-3.5", bookmarked && "fill-current")}
              />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              asChild
              aria-label="View quote page"
            >
              <Link href={`/quotes/${post._id}`}>
                <ExternalLink className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownload}
            disabled={downloading}
          >
            <Download className="size-3.5" />
            {downloading ? "Saving…" : `PNG (${downloadsCount})`}
          </Button>

          <Button type="button" variant="ghost" size="sm" asChild>
            <Link
              href={
                session?.user
                  ? `/dashboard/quotes/new?remix=${post._id}`
                  : `/playground?remix=${post._id}`
              }
            >
              <Sparkles className="size-3.5" />
              Remix
            </Link>
          </Button>

          {canManage ? (
            <>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  handleEdit
                    ? handleEdit(post)
                    : router.push(`/dashboard/quotes/${post._id}`)
                }
              >
                Edit
              </Button>
              {handleDuplicate ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDuplicate(post)}
                >
                  Duplicate
                </Button>
              ) : null}
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => handleDelete && handleDelete(post)}
              >
                Delete
              </Button>
            </>
          ) : null}

          {extraActions}
        </div>
      </CardContent>
    </Card>
  );
};

export default PromptCard;
