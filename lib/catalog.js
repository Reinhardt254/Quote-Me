import { readFileSync } from "fs";
import path from "path";

let cached = null;

function loadCatalog() {
  if (cached) return cached;
  const filePath = path.join(process.cwd(), "data", "catalog-quotes.json");
  const raw = JSON.parse(readFileSync(filePath, "utf8"));
  cached = {
    categories: Array.isArray(raw.categories) ? raw.categories : [],
    items: Array.isArray(raw.items) ? raw.items : [],
  };
  return cached;
}

export function listCatalogQuotes({
  category = null,
  q = "",
  page = 1,
  pageSize = 12,
} = {}) {
  const { categories, items } = loadCatalog();
  const term = (q || "").trim().toLowerCase();
  const cat = (category || "").trim().toLowerCase();

  let filtered = items;
  if (cat && cat !== "all") {
    filtered = filtered.filter(
      (item) => (item.category || "").toLowerCase() === cat
    );
  }
  if (term) {
    filtered = filtered.filter(
      (item) =>
        item.text?.toLowerCase().includes(term) ||
        item.author?.toLowerCase().includes(term) ||
        item.category?.toLowerCase().includes(term)
    );
  }

  const total = filtered.length;
  const safePageSize = Math.min(Math.max(Number(pageSize) || 12, 1), 48);
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(Number(page) || 1, 1), totalPages);
  const start = (safePage - 1) * safePageSize;
  const pageItems = filtered.slice(start, start + safePageSize);

  return {
    categories,
    items: pageItems,
    page: safePage,
    pageSize: safePageSize,
    total,
    totalPages,
  };
}
