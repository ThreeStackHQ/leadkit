"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Flame,
  Sun,
  Snowflake,
  BarChart3,
  Bell,
  Key,
  Settings,
  CreditCard,
  Menu,
  X,
  Target,
  LogOut,
  ChevronRight,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  matchParams?: Record<string, string>;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/dashboard", icon: LayoutDashboard },
  { label: "Leads All", href: "/dashboard/leads", icon: Users },
  { label: "Leads Hot", href: "/dashboard/leads?tier=hot", icon: Flame, matchParams: { tier: "hot" } },
  { label: "Leads Warm", href: "/dashboard/leads?tier=warm", icon: Sun, matchParams: { tier: "warm" } },
  { label: "Leads Cold", href: "/dashboard/leads?tier=cold", icon: Snowflake, matchParams: { tier: "cold" } },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Alerts", href: "/dashboard/alerts", icon: Bell },
  { label: "API Keys", href: "/dashboard/api-keys", icon: Key },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
];

function isActive(
  pathname: string,
  searchParams: URLSearchParams,
  item: NavItem
): boolean {
  const itemUrl = new URL(item.href, "http://localhost");
  const itemPath = itemUrl.pathname;
  const itemParams = itemUrl.searchParams;

  if (pathname !== itemPath) return false;

  if (item.matchParams) {
    for (const [key, value] of Object.entries(item.matchParams)) {
      if (searchParams.get(key) !== value) return false;
    }
    return true;
  }

  // For items without matchParams (like "Leads All"), only active when no tier param
  if (itemPath === "/dashboard/leads" && !item.matchParams) {
    return !searchParams.has("tier");
  }

  return itemParams.toString() === "" || itemParams.toString() === searchParams.toString();
}

function getBreadcrumb(pathname: string): string[] {
  const segments = pathname.replace("/dashboard", "").split("/").filter(Boolean);
  if (segments.length === 0) return ["Dashboard"];
  return segments.map((s) => s.charAt(0).toUpperCase() + s.slice(1));
}

function SidebarContent({
  pathname,
  searchParams,
  onLinkClick,
}: {
  pathname: string;
  searchParams: URLSearchParams;
  onLinkClick?: () => void;
}): React.ReactElement {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-4 py-5">
        <Target className="h-7 w-7 text-indigo-500" />
        <span className="text-lg font-bold text-white">LeadKit</span>
      </div>
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navItems.map((item) => {
          const active = isActive(pathname, searchParams, item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onLinkClick}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-indigo-500/10 text-indigo-500"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function DashboardLayoutInner({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);
  const breadcrumbs = getBreadcrumb(pathname);

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-slate-800 bg-slate-950 lg:block">
        <div className="fixed h-screen w-60 overflow-y-auto border-r border-slate-800">
          <SidebarContent pathname={pathname} searchParams={searchParams} />
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-60 bg-slate-950 shadow-xl">
            <div className="flex items-center justify-end px-4 pt-4">
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent
              pathname={pathname}
              searchParams={searchParams}
              onLinkClick={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        {/* Top header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 backdrop-blur-sm lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1 text-slate-400 hover:text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav className="flex items-center gap-1 text-sm text-slate-400">
              <span>Dashboard</span>
              {breadcrumbs.map((crumb) => (
                <span key={crumb} className="flex items-center gap-1">
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-white">{crumb}</span>
                </span>
              ))}
            </nav>
          </div>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold text-white hover:bg-indigo-600">
                D
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={8}
                className="z-50 min-w-[200px] rounded-md border border-slate-800 bg-slate-900 p-1 shadow-lg"
              >
                <DropdownMenu.Label className="px-3 py-2 text-xs text-slate-400">
                  demo@leadkit.io
                </DropdownMenu.Label>
                <DropdownMenu.Separator className="my-1 h-px bg-slate-800" />
                <DropdownMenu.Item className="flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-sm text-slate-300 outline-none hover:bg-slate-800 hover:text-white">
                  <LogOut className="h-4 w-4" />
                  Sign out
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <Suspense>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  );
}
