"use client";

import BibleVerseStudio from "@/components/bible/BibleVerseStudio";

export default function DashboardBiblePage() {
  return <BibleVerseStudio apiPath="/api/bible" />;
}
