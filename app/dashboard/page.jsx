"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Download,
  ExternalLink,
  Heart,
  PenSquare,
  Sparkles,
} from "lucide-react";
import { useSession } from "@lib/auth-client";
import PromptCard from "@/components/PromptCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const [posts, setPosts] = useState([]);
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    if (!userId) return;
    const load = async () => {
      const [postsRes, tplRes] = await Promise.all([
        fetch(`/api/users/${userId}/posts`),
        fetch("/api/templates"),
      ]);
      const postsData = postsRes.ok ? await postsRes.json() : [];
      const tplData = tplRes.ok ? await tplRes.json() : [];
      setPosts(Array.isArray(postsData) ? postsData : []);
      setTemplates(Array.isArray(tplData) ? tplData : []);
    };
    load();
  }, [userId]);

  const metrics = useMemo(() => {
    const published = posts.filter((p) => p.status !== "draft").length;
    const drafts = posts.filter((p) => p.status === "draft").length;
    const likes = posts.reduce((acc, p) => acc + (p.likesCount || 0), 0);
    const downloads = posts.reduce((acc, p) => acc + (p.downloads || 0), 0);
    return { published, drafts, likes, downloads };
  }, [posts]);

  const handleDelete = async (post) => {
    const confirmed = confirm("Delete this quote?");
    if (!confirmed) return;
    const response = await fetch(`/api/prompt/${post._id}`, {
      method: "DELETE",
    });
    if (!response.ok) return;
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
    toast.success("Duplicated as draft");
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border bg-card p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Welcome back, {session?.user?.name || "Creator"}
          </h2>
          <p className="text-sm text-muted-foreground">
            Create new posters, organize collections, or configure your Brand
            Kit.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {session?.user?.username ? (
            <Button asChild variant="outline" size="sm">
              <Link href={`/u/${encodeURIComponent(session.user.username)}`}>
                <ExternalLink className="size-3.5" />
                Public profile
              </Link>
            </Button>
          ) : null}
          <Button asChild size="sm">
            <Link href="/dashboard/quotes/new">
              <PenSquare className="size-3.5" />
              New quote
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Published
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{metrics.published}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Drafts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{metrics.drafts}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <Heart className="size-3.5 text-primary" />
              Total likes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{metrics.likes}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <Download className="size-3.5 text-secondary" />
              Total downloads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{metrics.downloads}</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick start from template */}
      {templates.length > 0 ? (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <Sparkles className="size-4 text-primary" />
              Quick start with a template
            </h3>
            <Button asChild variant="ghost" size="sm">
              <Link href="/templates">
                All {templates.length} layouts
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {templates.slice(0, 4).map((tpl) => (
              <Link
                key={tpl.id}
                href={`/dashboard/quotes/new?template=${tpl.slug}`}
                className="flex flex-col justify-between gap-2 rounded-xl border bg-card p-4 transition hover:border-primary"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{tpl.name}</span>
                  <Badge variant="outline" className="capitalize">
                    {tpl.category}
                  </Badge>
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {tpl.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {/* Recent quotes */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Recent quotes</h3>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/quotes">View all ({posts.length})</Link>
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {posts.slice(0, 6).map((post) => (
            <PromptCard
              key={post._id}
              post={post}
              handleEdit={() => router.push(`/dashboard/quotes/${post._id}`)}
              handleDelete={handleDelete}
              handleDuplicate={handleDuplicate}
            />
          ))}
        </div>
        {posts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="font-medium">No quotes yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Launch the studio to design and download your first poster.
              </p>
              <Button asChild className="mt-4">
                <Link href="/dashboard/quotes/new">Create your first quote</Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
