import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-12 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
        <div className="flex flex-col gap-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              Q
            </span>
            <span className="text-base font-bold tracking-tight">Quote-Me</span>
          </Link>
          <p className="text-sm text-muted-foreground">
            The SaaS quote poster studio for writers, creators, and teams. Turn
            ideas into crisp social graphics in seconds.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <p className="font-semibold text-foreground">Product</p>
          <Link
            href="/templates"
            className="text-muted-foreground hover:text-foreground"
          >
            Template gallery
          </Link>
          <Link
            href="/playground"
            className="text-muted-foreground hover:text-foreground"
          >
            Live playground
          </Link>
          <Link
            href="/explore"
            className="text-muted-foreground hover:text-foreground"
          >
            Discover quotes
          </Link>
          <Link
            href="/dashboard"
            className="text-muted-foreground hover:text-foreground"
          >
            Creator studio
          </Link>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <p className="font-semibold text-foreground">Template styles</p>
          <Link
            href="/templates?category=minimal"
            className="text-muted-foreground hover:text-foreground"
          >
            Minimal layouts
          </Link>
          <Link
            href="/templates?category=photo"
            className="text-muted-foreground hover:text-foreground"
          >
            Photo & glass cards
          </Link>
          <Link
            href="/templates?category=editorial"
            className="text-muted-foreground hover:text-foreground"
          >
            Editorial & magazine
          </Link>
          <Link
            href="/templates?category=bold"
            className="text-muted-foreground hover:text-foreground"
          >
            Bold & brutalist
          </Link>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <p className="font-semibold text-foreground">Studio tools</p>
          <Link
            href="/dashboard/collections"
            className="text-muted-foreground hover:text-foreground"
          >
            Collections
          </Link>
          <Link
            href="/dashboard/brand"
            className="text-muted-foreground hover:text-foreground"
          >
            Brand kit
          </Link>
          <Link
            href="/dashboard/favorites"
            className="text-muted-foreground hover:text-foreground"
          >
            Saved favorites
          </Link>
          <Link
            href="/dashboard/settings"
            className="text-muted-foreground hover:text-foreground"
          >
            Creator profile
          </Link>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row sm:px-10">
          <p>© {new Date().getFullYear()} Quote-Me. Crafted for creators.</p>
          <p>14 layouts · 4 social formats · Instant HD PNG & JPEG export</p>
        </div>
      </div>
    </footer>
  );
}
