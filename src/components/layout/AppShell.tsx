"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Globe,
  HardDrive,
  History,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sun,
  Ticket,
  Wrench,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { getPhase2Dict } from "@/lib/i18n/phase2";
import { SmartTriageDrawer } from "@/components/triage/SmartTriageDrawer";
import type { SessionUser } from "@/types/domain";

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, dict, toggleLocale } = useLanguage();
  const p2 = getPhase2Dict(locale);
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStaff = user.role === "TECHNICIAN" || user.role === "ADMIN";

  const navItems = [
    {
      href: "/dashboard",
      label: dict.nav.dashboard,
      icon: LayoutDashboard,
      show: true,
    },
    {
      href: "/troubleshooter",
      label: dict.nav.troubleshooter,
      icon: LifeBuoy,
      show: true,
    },
    {
      href: "/kb",
      label: p2.nav.kb,
      icon: BookOpen,
      show: true,
    },
    {
      href: "/tickets",
      label: dict.nav.myTickets,
      icon: Ticket,
      show: true,
    },
    {
      href: "/tickets/new",
      label: dict.nav.newTicket,
      icon: PlusCircle,
      show: true,
    },
    {
      href: "/workbench",
      label: dict.nav.workbench,
      icon: Wrench,
      show: isStaff,
    },
    {
      href: "/analytics",
      label: p2.nav.analytics,
      icon: BarChart3,
      show: isStaff,
    },
    {
      href: "/audit",
      label: locale === "ro" ? "Jurnal Audit" : "Audit Log",
      icon: History,
      show: user.role === "ADMIN",
    },
    {
      href: "/assets",
      label: dict.nav.assets,
      icon: HardDrive,
      show: true,
    },
  ].filter((item) => item.show);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-100">
      <div className="flex items-center justify-between border-b border-navy-800 px-5 py-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-3"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white shadow-inner">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-wide text-white">
              {dict.brand.company}
            </div>
            <div className="text-[11px] font-medium text-blue-300">
              {dict.brand.portalTitle}
            </div>
          </div>
        </Link>
        <button
          type="button"
          className="rounded-lg p-1.5 text-slate-300 hover:bg-navy-800 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/tickets" && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-300 hover:bg-navy-800 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-navy-800 p-4">
        <div className="rounded-lg bg-navy-950/60 p-3">
          <div className="text-xs text-slate-400">{dict.nav.signedInAs}</div>
          <div className="mt-0.5 truncate text-sm font-semibold text-white">
            {user.name}
          </div>
          <div className="truncate text-xs text-slate-400">{user.email}</div>
          <div className="mt-2 inline-flex items-center rounded-full bg-blue-500/20 px-2 py-0.5 text-[11px] font-semibold text-blue-300">
            {dict.roles[user.role]}
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-navy-700 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-navy-800 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4" />
          {dict.nav.logout}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {user.department}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Bilingual RO / EN Toggle */}
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
              title="Switch Language (RO / EN)"
            >
              <Globe className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>{locale === "ro" ? "RO" : "EN"}</span>
              <span className="text-slate-400">/</span>
              <span className="text-slate-400">{locale === "ro" ? "EN" : "RO"}</span>
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-navy-700" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Global Offline-First Smart Triage Assistant Drawer */}
      <SmartTriageDrawer />
    </div>
  );
}
