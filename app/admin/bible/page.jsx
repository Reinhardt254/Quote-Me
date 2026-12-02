"use client";

import BibleVerseStudio from "@/components/bible/BibleVerseStudio";

export default function AdminBiblePage() {
  return <BibleVerseStudio apiPath="/api/bible" />;
}
