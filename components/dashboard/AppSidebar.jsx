"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookMarked,
  Bookmark,
  FolderKanban,
  Home,
  Images,
  LayoutDashboard,
  Palette,
  PenSquare,
  Quote,
  Settings,
  Shapes,
  Shield,
  Users,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useSession } from "@lib/auth-client";
import { isAdminClient } from "@/lib/admin-client";

const userLinks = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/quotes/new", label: "New quote", icon: PenSquare },
  { href: "/dashboard/quotes", label: "My quotes", icon: Quote },
  { href: "/dashboard/bible", label: "Bible verses", icon: BookMarked },
  { href: "/dashboard/collections", label: "Collections", icon: FolderKanban },
  { href: "/dashboard/favorites", label: "Favorites", icon: Bookmark },
  { href: "/dashboard/brand", label: "Brand kit", icon: Palette },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const adminLinks = [
  { href: "/admin", label: "Admin overview", icon: Shield },
  { href: "/admin/quotes", label: "All quotes", icon: Quote },
  { href: "/admin/bible", label: "Bible verses", icon: BookMarked },
  { href: "/admin/templates", label: "Templates", icon: Shapes },
  { href: "/admin/images", label: "Image library", icon: Images },
  { href: "/admin/users", label: "Users", icon: Users },
];

export function AppSidebar({ variant = "user" }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const admin = isAdminClient(session?.user);
  const links = variant === "admin" ? adminLinks : userLinks;

  const isLinkActive = (href) => {
    if (pathname === href) return true;
    if (href === "/dashboard" || href === "/admin") return false;
    if (href === "/dashboard/quotes" && pathname === "/dashboard/quotes/new") {
      return false;
    }
    return pathname.startsWith(`${href}/`);
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/" />}
              tooltip="Quote-Me"
              className="group-data-[collapsible=icon]:justify-center"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                Q
              </span>
              <span className="truncate font-semibold group-data-[collapsible=icon]:hidden">
                Quote-Me
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            {variant === "admin" ? "Admin Console" : "Creator Studio"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {links.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    render={<Link href={item.href} />}
                    isActive={isLinkActive(item.href)}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {variant === "user" && admin ? (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton render={<Link href="/admin" />}>
                    <Shield />
                    <span>Admin dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}

        {variant === "admin" ? (
          <SidebarGroup>
            <SidebarGroupLabel>Studio</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton render={<Link href="/dashboard" />}>
                    <LayoutDashboard />
                    <span>Creator dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href="/" />}>
              <Home />
              <span>Marketing site</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
