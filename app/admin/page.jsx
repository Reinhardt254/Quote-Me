"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminHomePage() {
  const [stats, setStats] = useState({
    quotes: 0,
    publishedQuotes: 0,
    draftQuotes: 0,
    downloads: 0,
    templates: 0,
    activeTemplates: 0,
    images: 0,
    users: 0,
    likes: 0,
    topTags: [],
  });

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/stats");
      if (!res.ok) return;
      setStats(await res.json());
    };
    load();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Admin dashboard</h2>
        <p className="text-sm text-muted-foreground">
          Platform metrics, moderation, template studio, and user roles.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Total quotes
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold">{stats.quotes}</p>
              <p className="text-xs text-muted-foreground">
                {stats.publishedQuotes} published · {stats.draftQuotes} drafts
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/quotes">Manage</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Templates
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold">{stats.templates}</p>
              <p className="text-xs text-muted-foreground">
                {stats.activeTemplates} active
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/templates">Manage</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Stock images
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-end justify-between">
            <p className="text-3xl font-bold">{stats.images}</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/images">Manage</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
              Registered users
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-end justify-between">
            <p className="text-3xl font-bold">{stats.users}</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/users">Manage</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Engagement</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border bg-muted/30 p-4">
              <p className="text-xs text-muted-foreground">Poster downloads</p>
              <p className="mt-1 text-2xl font-bold">{stats.downloads}</p>
            </div>
            <div className="rounded-lg border bg-muted/30 p-4">
              <p className="text-xs text-muted-foreground">Total likes</p>
              <p className="mt-1 text-2xl font-bold">{stats.likes}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top topic tags</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {stats.topTags?.length ? (
              stats.topTags.map((item) => (
                <Badge key={item.tag} variant="secondary" className="gap-1.5">
                  #{item.tag}
                  <span className="opacity-70">({item.count})</span>
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No tags yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
