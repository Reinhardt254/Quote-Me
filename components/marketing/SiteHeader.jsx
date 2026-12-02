"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@lib/auth-client";
import { isAdminClient } from "@/lib/admin-client";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/templates", label: "Templates" },
  { href: "/library", label: "Library" },
  { href: "/explore", label: "Explore" },
  { href: "/playground", label: "Playground" },
];

const SiteHeader = () => {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const image = session?.user?.image;
  const admin = isAdminClient(session?.user);

  const handleSignOut = () => {
    setOpen(false);
    signOut();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6 sm:px-10">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground shadow-xs">
            Q
          </span>
          <span className="text-lg font-bold tracking-tight">Quote-Me</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "transition-colors hover:text-foreground",
                pathname === item.href && "font-semibold text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                className={cn(
                  "transition-colors hover:text-foreground",
                  pathname.startsWith("/dashboard") &&
                    "font-semibold text-foreground"
                )}
              >
                Dashboard
              </Link>
              {admin ? (
                <Link
                  href="/admin"
                  className={cn(
                    "transition-colors hover:text-foreground",
                    pathname.startsWith("/admin") &&
                      "font-semibold text-foreground"
                  )}
                >
                  Admin
                </Link>
              ) : null}
            </>
          ) : null}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {session?.user ? (
            <>
              {admin ? (
                <Button asChild variant="outline">
                  <Link href="/admin">Admin</Link>
                </Button>
              ) : null}
              <Button asChild>
                <Link href="/dashboard/quotes/new">
                  <Sparkles className="size-4" />
                  Create quote
                </Link>
              </Button>
              <Button variant="outline" onClick={handleSignOut}>
                Sign out
              </Button>
              {image ? (
                <Link href="/dashboard">
                  <Image
                    src={image}
                    width={36}
                    height={36}
                    className="rounded-full ring-1 ring-border"
                    alt="profile"
                  />
                </Link>
              ) : null}
            </>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href="/playground">Try free</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/sign-up">Sign up</Link>
              </Button>
              <Button asChild>
                <Link href="/sign-in">Sign in</Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-md border border-border md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border bg-background px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {session?.user ? (
              <>
                <Link href="/dashboard" onClick={() => setOpen(false)}>
                  Dashboard
                </Link>
                {admin ? (
                  <Button asChild variant="outline">
                    <Link href="/admin" onClick={() => setOpen(false)}>
                      Admin
                    </Link>
                  </Button>
                ) : null}
                <Button asChild>
                  <Link
                    href="/dashboard/quotes/new"
                    onClick={() => setOpen(false)}
                  >
                    Create quote
                  </Link>
                </Button>
                <Button variant="outline" onClick={handleSignOut}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline">
                  <Link href="/sign-up" onClick={() => setOpen(false)}>
                    Sign up
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/sign-in" onClick={() => setOpen(false)}>
                    Sign in
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
};

export default SiteHeader;
