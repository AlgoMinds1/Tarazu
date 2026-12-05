"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  CalendarDays,
  Compass,
  FileSpreadsheet,
  GitCompare,
  LayoutDashboard,
  MapPin,
  Menu,
  Mic,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Radar,
  Scale,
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
    { href: "/farmer", label: t.nav.home, icon: Mic, primaryMobile: true },
    { href: "/farmer/forecast", label: t.nav.forecast, icon: BarChart3, primaryMobile: true },
    { href: "/farmer/sell", label: t.nav.sell, icon: Scale, primaryMobile: true },
    { href: "/farmer/radar", label: t.nav.radar, icon: Radar, primaryMobile: true },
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

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--bg)]">
      <SampleRibbon />

      <div className="flex flex-1">
        {/* 768-1199px: 72px icon rail; 1200px+: 264px sidebar (collapsible via [) */}
        <aside
          className={cn(
            "hidden md:flex flex-col border-r border-[var(--line)] bg-[var(--surface)] transition-all duration-200 sticky top-0 h-[100dvh]",
            collapsed ? "w-[72px]" : "w-[72px] xl:w-[264px]"
          )}
        >
          <div className="flex h-16 items-center justify-between border-b border-[var(--line)] px-4">
            <div className="hidden xl:block">
              <BrandLogo href={roleHome} compact={collapsed} />
            </div>
            <div className="xl:hidden">
              <BrandLogo href={roleHome} compact />
            </div>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar ([)"
              title="Toggle sidebar ([)"
              className="hidden xl:flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-raised)] hover:text-[var(--text)]"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          {!collapsed && (
            <div className="hidden xl:block border-b border-[var(--line)] p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[var(--muted)]">
                <span>{role} portal</span>
                <Link href="/" className="hover:text-[var(--lime)]">
                  Public
                </Link>
              </div>
              <label className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-2.5 py-2 text-xs">
                <MapPin className="h-3.5 w-3.5 text-[var(--lime)] shrink-0" />
                <select
                  aria-label="Active mandi"
                  value={selectedMandiId}
                  onChange={(e) => setSelectedMandiId(e.target.value)}
                  className="w-full bg-transparent text-[var(--text)] focus:outline-none"
                >
                  {MANDIS.map((m) => (
                    <option key={m.id} value={m.id} className="bg-[var(--surface)]">
                      {m.name} ({m.district})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <nav className="flex-1 overflow-y-auto p-2.5 space-y-1">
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
                    "group relative flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[color-mix(in_srgb,var(--lime)_12%,transparent)] text-[var(--lime)] shadow-[inset_0_0_16px_var(--glow-lime)]"
                      : "text-[var(--muted)] hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]"
                  )}
                >
                  {active && (
                    <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[var(--lime)] shadow-[0_0_8px_var(--lime)]" />
                  )}
                  <Icon className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-[1px]" />
                  {!collapsed && (
                    <span className="hidden xl:inline truncate">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom data-freshness & toggles */}
          <div className="border-t border-[var(--line)] p-3 space-y-2.5">
            {!collapsed && (
              <div className="hidden xl:flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs">
                <span className="flex items-center gap-1.5 text-[var(--text)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--lime)]" />
                  {t.common.dataDate}
                </span>
                <span className="text-[var(--muted)]">Sample</span>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              {!collapsed && (
                <div className="hidden xl:flex rounded-lg border border-[var(--line)] bg-[var(--bg)] p-0.5 text-[11px]">
                  {(["en", "hi", "mr"] as Lang[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLang(l)}
                      className={cn(
                        "rounded-md px-2 py-1 font-medium",
                        lang === l
                          ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                          : "text-[var(--muted)]"
                      )}
                    >
                      {l === "en" ? "EN" : l === "hi" ? "हिं" : "मरा"}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle Dark / Field theme"
                title={theme === "dark" ? "Switch to Field Mode" : "Switch to Mandi at Night"}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </aside>

        {/* Main content column */}
        <div className="flex flex-1 flex-col min-w-0 pb-20 md:pb-0">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--line)] bg-[var(--glass)] px-4 backdrop-blur-[14px] sm:px-6">
            <div className="flex items-center gap-3 md:hidden">
              <BrandLogo href={roleHome} compact />
              <select
                aria-label="Active mandi"
                value={selectedMandiId}
                onChange={(e) => setSelectedMandiId(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[var(--line)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)]"
              >
                {MANDIS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden md:flex items-center gap-2 text-xs text-[var(--muted)]">
              <span className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[var(--text)] capitalize">
                {role} Portal
              </span>
              <span>·</span>
              <span>{t.common.dataDate}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex xl:hidden rounded-lg border border-[var(--line)] bg-[var(--surface)] p-0.5 text-[11px]">
                {(["en", "hi", "mr"] as Lang[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLang(l)}
                    className={cn(
                      "rounded-md px-2 py-1 font-medium",
                      lang === l
                        ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                        : "text-[var(--muted)]"
                    )}
                  >
                    {l === "en" ? "EN" : l === "hi" ? "हिं" : "मरा"}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                aria-label="Notifications"
                className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--lime)]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[var(--lime)]" />
                )}
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 sm:py-6">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar (<768px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[var(--line-strong)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] md:hidden"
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
              className="block rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3.5 hover:border-[var(--lime)]"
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
                className="flex min-h-[48px] items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm font-medium text-[var(--text)]"
              >
                <Icon className="h-4 w-4 text-[var(--lime)]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button type="button" onClick={toggleTheme} className="btn-secondary mt-2 min-h-[48px] w-full">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === "dark" ? "Switch to Field Mode (Sunlight)" : "Switch to Mandi at Night"}
          </button>
        </div>
      </Drawer>
    </div>
  );
}
