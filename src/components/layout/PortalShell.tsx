"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Bell,
  CalendarDays,
  Compass,
  FileSpreadsheet,
  GitCompare,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Mic,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Radar,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Truck,
} from "lucide-react";
import { BrandLogo, SampleRibbon } from "@/components/ui/Logo";
import { Drawer } from "@/components/ui/Drawer";
import { Lang, useApp } from "@/context/AppContext";
import { MANDIS } from "@/mock/mandis";
import { cn } from "@/lib/utils";

export type PortalRole = "farmer" | "trader" | "admin";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  primaryMobile?: boolean;
}

export function PortalShell({
  role,
  children,
}: {
  role: PortalRole;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    selectedMandiId,
    setSelectedMandiId,
    t,
    notifications,
    markAllRead,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "[" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        setCollapsed((c) => !c);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const farmerNav: NavItem[] = [
    { href: "/farmer", label: t.nav.dashboard, icon: LayoutDashboard, primaryMobile: true },
    { href: "/farmer/bhav-check", label: t.nav.home, icon: Mic, primaryMobile: true },
    { href: "/farmer/forecast", label: t.nav.forecast, icon: BarChart3, primaryMobile: true },
    { href: "/farmer/sell", label: t.nav.sell, icon: Scale, primaryMobile: true },
    { href: "/farmer/radar", label: t.nav.radar, icon: Radar },
    { href: "/farmer/compare", label: t.nav.compare, icon: GitCompare },
    { href: "/farmer/weather-festivals", label: t.nav.weather, icon: CalendarDays },
    { href: "/farmer/explorer", label: t.nav.explorer, icon: Compass },
    { href: "/farmer/alerts", label: t.nav.alerts, icon: Bell },
    { href: "/farmer/settings", label: t.nav.settings, icon: Settings },
  ];

  const traderNav: NavItem[] = [
    { href: "/trader", label: t.nav.dashboard, icon: LayoutDashboard, primaryMobile: true },
    { href: "/trader/arrivals", label: t.nav.arrivals, icon: Truck, primaryMobile: true },
    { href: "/trader/procurement", label: t.nav.procurement, icon: Scale, primaryMobile: true },
    { href: "/trader/compare", label: t.nav.compare, icon: GitCompare, primaryMobile: true },
    { href: "/trader/reports", label: t.nav.reports, icon: FileSpreadsheet },
    { href: "/farmer/forecast", label: t.nav.forecast, icon: BarChart3 },
    { href: "/farmer/radar", label: t.nav.radar, icon: Radar },
  ];

  const adminNav: NavItem[] = [
    { href: "/admin", label: "Overview", icon: Activity, primaryMobile: true },
    { href: "/admin/ingestion", label: "Ingestion", icon: Truck, primaryMobile: true },
    { href: "/admin/quality", label: "Quality", icon: ShieldCheck, primaryMobile: true },
    { href: "/admin/models", label: "Models", icon: BarChart3, primaryMobile: true },
    { href: "/admin/drift", label: "Drift", icon: Radar },
    { href: "/admin/users", label: "Users", icon: Settings },
  ];

  const navItems =
    role === "farmer" ? farmerNav : role === "trader" ? traderNav : adminNav;
  const mobileBarItems = navItems.filter((n) => n.primaryMobile).slice(0, 4);

  const roleHome =
    role === "farmer" ? "/farmer" : role === "trader" ? "/trader" : "/admin";
  const roleInitials = role === "farmer" ? "FM" : role === "trader" ? "TR" : "AD";
  const roleLabel =
    role === "farmer" ? "Farmer Account" : role === "trader" ? "Trading Desk" : "Ops Admin";

  const hideSampleRibbon =
    pathname === "/farmer" ||
    pathname === "/farmer/forecast" ||
    pathname === "/farmer/bhav-check" ||
    pathname === "/farmer/explorer" ||
    pathname === "/farmer/compare" ||
    pathname.startsWith("/farmer/mandi/") ||
    pathname.startsWith("/farmer/why/");

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {!hideSampleRibbon && <SampleRibbon />}

      {/* Top Full-Width Frosted Navbar (Nexora-style) */}
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--glass)] backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="Back to landing"
              title="Back to landing"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--lime)] hover:text-[var(--text)]"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <BrandLogo href={roleHome} />
          </div>

          {/* Center Search / Active Mandi Pill */}
          <label className="hidden md:flex w-full max-w-sm items-center gap-2.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-xs shadow-sm">
            <Search className="h-3.5 w-3.5 text-[var(--muted)] shrink-0" />
            <select
              aria-label="Active mandi"
              value={selectedMandiId}
              onChange={(e) => setSelectedMandiId(e.target.value)}
              className="w-full bg-transparent font-medium text-[var(--text)] focus:outline-none"
            >
              {MANDIS.map((m) => (
                <option key={m.id} value={m.id} className="bg-[var(--surface-solid)] text-[var(--text)]">
                  {m.name} ({m.district})
                </option>
              ))}
            </select>
          </label>

          {/* Right Status Pills & Actions */}
          <div className="flex items-center gap-2">
            <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] capitalize">
              <span className="h-2 w-2 rounded-full bg-[var(--lime)]" />
              {role} · {t.common.dataDate}
            </span>

            <div className="flex rounded-full border border-[var(--line)] bg-[var(--surface)] p-0.5 text-[11px]">
              {(["en", "hi", "mr"] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={cn(
                    "rounded-full px-2.5 py-1 font-medium transition-colors",
                    lang === l
                      ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  )}
                >
                  {l === "en" ? "EN" : l === "hi" ? "हिं" : "मरा"}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark / Field theme"
              title={theme === "dark" ? "Switch to Field Mode" : "Switch to Night Mode"}
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--lime)]"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--lime)]" />
              )}
            </button>

            <Link
              href="/"
              aria-label="Exit portal"
              title="Exit to landing"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
            >
              <LogOut className="h-4 w-4" />
            </Link>

            <span className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-[var(--lime)] text-xs font-bold text-[var(--lime-ink)]">
              {roleInitials}
            </span>
          </div>
        </div>
      </header>

      {/* Below Top Navbar: Floating Sidebar Card + Main Glass Workspace */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-4 p-3 sm:p-5 pb-24 md:pb-5">
        {/* Left Floating Sidebar Card (Nexora-style) */}
        <aside
          className={cn(
            "hidden md:flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--glass)] backdrop-blur-2xl shadow-[var(--card-shadow)] transition-all duration-200 sticky top-20 h-[calc(100dvh-6.5rem)]",
            collapsed ? "w-[74px]" : "w-[74px] xl:w-[250px]"
          )}
        >
          <div className="flex flex-col flex-1 overflow-hidden p-2.5">
            <div className="mb-2 flex items-center justify-between px-2 pt-1">
              {!collapsed && (
                <span className="hidden xl:inline text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Navigation
                </span>
              )}
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label="Toggle sidebar ([)"
                title="Toggle sidebar ([)"
                className="hidden xl:flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-raised)] hover:text-[var(--text)] ml-auto"
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === roleHome
                    ? pathname === roleHome
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    className={cn(
                      "group flex min-h-[42px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all",
                      active
                        ? "bg-[var(--lime)] text-[var(--lime-ink)] shadow-sm font-semibold"
                        : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && (
                      <span className="hidden xl:inline truncate">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Bottom User / Mandi Footer in Sidebar */}
          <div className="border-t border-[var(--line)] p-3 space-y-2">
            {!collapsed && (
              <div className="hidden xl:flex items-center gap-2.5 rounded-xl bg-[var(--surface)] p-2.5 border border-[var(--line)]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--lime)] text-xs font-bold text-[var(--lime-ink)]">
                  {roleInitials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--text)] capitalize">
                    {roleLabel}
                  </p>
                  <p className="truncate text-[11px] text-[var(--muted)] flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[var(--lime)]" />
                    {MANDIS.find((m) => m.id === selectedMandiId)?.name ?? "Lasalgaon"}
                  </p>
                </div>
              </div>
            )}

            {!collapsed && (
              <div className="hidden xl:grid grid-cols-2 gap-1.5">
                <Link
                  href={role === "farmer" ? "/farmer/settings" : roleHome}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] py-2 text-xs font-medium text-[var(--text)] hover:border-[var(--lime)]"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Settings
                </Link>
                <Link
                  href="/"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] py-2 text-xs font-medium text-[var(--text)] hover:border-[var(--coral)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </Link>
              </div>
            )}
          </div>
        </aside>

        {/* Right Main Frosted Glass Container */}
        <main className="flex-1 min-w-0 rounded-3xl border border-[var(--line)] bg-[var(--glass)] backdrop-blur-xl shadow-[var(--card-shadow)] p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2 md:hidden">
            <select
              aria-label="Active mandi"
              value={selectedMandiId}
              onChange={(e) => setSelectedMandiId(e.target.value)}
              className="min-h-[40px] w-full rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--text)]"
            >
              {MANDIS.map((m) => (
                <option key={m.id} value={m.id} className="bg-[var(--surface-solid)]">
                  {m.name} ({m.district})
                </option>
              ))}
            </select>
          </div>
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (<768px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[var(--line-strong)] bg-[var(--glass)] backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {mobileBarItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === roleHome
              ? pathname === roleHome
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium",
                active ? "text-[var(--lime)]" : "text-[var(--muted)]"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium text-[var(--muted)]"
        >
          <Menu className="h-5 w-5" />
          <span>{t.nav.more}</span>
        </button>
      </nav>

      {/* Notification Drawer */}
      <Drawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifications"
        subtitle="Price alerts, glut warnings, and Trust Ledger updates"
        footer={
          <button type="button" onClick={markAllRead} className="btn-secondary min-h-[44px] w-full text-xs">
            Mark all as read
          </button>
        }
      >
        <div className="space-y-3">
          {notifications.map((n) => (
            <Link
              key={n.id}
              href={n.href}
              onClick={() => setNotifOpen(false)}
              className="block rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3.5 hover:border-[var(--lime)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--text)]">{n.title}</span>
                {n.unread && <span className="h-2 w-2 rounded-full bg-[var(--lime)]" />}
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">{n.body}</p>
              <span className="mt-2 block text-[11px] text-[var(--muted)]">{n.time}</span>
            </Link>
          ))}
        </div>
      </Drawer>

      {/* Mobile More Drawer */}
      <Drawer open={moreOpen} onClose={() => setMoreOpen(false)} title="All Pages">
        <div className="grid grid-cols-1 gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className="flex min-h-[48px] items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-sm font-medium text-[var(--text)]"
              >
                <Icon className="h-4 w-4 text-[var(--lime)]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button type="button" onClick={toggleTheme} className="btn-secondary mt-2 min-h-[48px] w-full">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === "dark" ? "Switch to Field Mode (Sunlight)" : "Switch to Night Mode"}
          </button>
        </div>
      </Drawer>
    </div>
  );
}
