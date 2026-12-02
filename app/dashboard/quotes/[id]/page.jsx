"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import QuoteEditor from "@/components/quote/QuoteEditor";

export default function EditQuotePage() {
  const params = useParams();
  const id = params?.id;
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      const response = await fetch(`/api/prompt/${id}`);
      if (!response.ok) {
        setError("Quote not found");
        return;
      }
      const data = await response.json();
      setPost(data);
    };
    load();
  }, [id]);

  if (error) {
    return <p className="text-destructive">{error}</p>;
  }

  if (!post) {
    return <p className="text-muted-foreground">Loading quote…</p>;
  }

  return (
    <Suspense
      fallback={<p className="text-sm text-muted-foreground">Loading studio…</p>}
    >
      <QuoteEditor
        mode="edit"
        quoteId={id}
        initialPost={{
          prompt: post.prompt,
          author: post.author || "",
          tag: post.tag,
          image: post.image || "",
          templateId: post.templateId || "",
          aspectRatio: post.aspectRatio || "1:1",
          styleConfig: post.styleConfig || null,
          status: post.status || "published",
        }}
      />
    </Suspense>
  );
}
