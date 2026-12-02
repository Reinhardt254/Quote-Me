"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookMarked } from "lucide-react";
import TemplatePicker from "@/components/quote/TemplatePicker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function BibleVerseStudio({ apiPath = "/api/bible" }) {
  const [reference, setReference] = useState("Psalms 3:4-5");
  const [loading, setLoading] = useState(false);
  const [verse, setVerse] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [templateId, setTemplateId] = useState("");

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setTemplates(list);
        const brutalist = list.find(
          (t) => t.slug === "brutalist" || t.layoutKey === "brutalist"
        );
        setTemplateId((brutalist || list[0])?.id || "");
      })
      .catch(() => {});
  }, []);

  const handleFetch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setVerse(null);
    try {
      const response = await fetch(apiPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch verse");
      }
      setVerse(data);
      toast.success(`Loaded ${data.reference}`);
    } catch (error) {
      toast.error(error.message || "Failed to fetch verse");
    } finally {
      setLoading(false);
    }
  };

  const selectedTemplate =
    templates.find((item) => item.id === templateId) || null;

  const studioUrl = () => {
    if (!verse) return "/dashboard/quotes/new";
    const params = new URLSearchParams({
      prompt: verse.text,
      author: verse.reference,
      tag: "bible",
      template:
        selectedTemplate?.slug ||
        selectedTemplate?.layoutKey ||
        "brutalist",
    });
    return `/dashboard/quotes/new?${params.toString()}`;
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <Badge variant="secondary" className="mb-3 gap-1.5">
          <BookMarked className="size-3.5" />
          TLB · local Bible data
        </Badge>
        <h2 className="text-2xl font-semibold">Bible verses</h2>
        <p className="text-sm text-muted-foreground">
          Look up a reference like <code>John 3:16</code> or{" "}
          <code>Psalms 3:4-5</code> from The Living Bible, then open it in the
          studio.
        </p>
      </div>

      <form
        onSubmit={handleFetch}
        className="flex flex-col gap-4 rounded-xl border bg-card p-5"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="reference">Scripture reference</Label>
          <Input
            id="reference"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Psalms 3:4-5"
            required
          />
        </div>

        <TemplatePicker
          templates={templates}
          value={templateId}
          onChange={(tpl) => setTemplateId(tpl?.id || "")}
          buttonLabel="Choose a template"
        />

        <Button type="submit" disabled={loading}>
          {loading ? "Fetching…" : "Fetch verse"}
        </Button>
      </form>

      {verse ? (
        <div className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {verse.reference} · {verse.translation}
            </p>
            <p className="mt-3 text-lg leading-relaxed">“{verse.text}”</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href={studioUrl()}>Open in studio</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(verse.text);
                toast.success("Copied verse text");
              }}
            >
              Copy text
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
