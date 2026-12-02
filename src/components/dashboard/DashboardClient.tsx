"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HardDrive,
  LifeBuoy,
  PlusCircle,
  Sparkles,
  Ticket,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  CategoryIcon,
  PriorityBadge,
  SlaBadge,
  StatusBadge,
} from "@/components/ui/Badges";
import type { ItCategory, SessionUser } from "@/types/domain";

interface DashboardTicket {
  id: string;
  ticketNumber: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  slaDueAt: string;
  createdAt: string;
  assignee: { name: string } | null;
}

interface DashboardPlaybook {
  id: string;
  slug: string;
  category: string;
  titleRo: string;
  titleEn: string;
  deflectionCount: number;
}

export function DashboardClient({
  user,
  stats,
  recentTickets,
  topPlaybooks,
}: {
  user: SessionUser;
  stats: {
    openTickets: number;
    slaAtRisk: number;
    resolvedTickets: number;
    totalAssets: number;
  };
  recentTickets: DashboardTicket[];
  topPlaybooks: DashboardPlaybook[];
}) {
  const { locale, dict } = useLanguage();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {dict.dashboard.welcome}, {user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {dict.dashboard.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/troubleshooter" className="btn-secondary">
            <LifeBuoy className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            {dict.nav.troubleshooter}
          </Link>
          <Link href="/tickets/new" className="btn-primary">
            <PlusCircle className="h-4 w-4" />
            {dict.nav.newTicket}
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {dict.dashboard.openTickets}
            </span>
            <Ticket className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-3 text-3xl font-bold">{stats.openTickets}</div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {dict.dashboard.slaAtRisk}
            </span>
            <AlertTriangle className="h-5 w-5 text-amber-500" />
          </div>
          <div className="mt-3 text-3xl font-bold text-amber-600 dark:text-amber-400">
            {stats.slaAtRisk}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {dict.dashboard.resolvedTickets}
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </div>
          <div className="mt-3 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats.resolvedTickets}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {dict.dashboard.totalAssets}
            </span>
            <HardDrive className="h-5 w-5 text-navy-600 dark:text-blue-400" />
          </div>
          <div className="mt-3 text-3xl font-bold">{stats.totalAssets}</div>
        </div>
      </div>

      {/* Quick Action Banners */}
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/troubleshooter"
          className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-navy-900 to-blue-900 p-6 text-white shadow-md transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-semibold text-blue-200">
                <Sparkles className="h-3.5 w-3.5" />
                10 Playbooks · RO / EN
              </div>
              <h2 className="mt-3 text-lg font-bold">
                {dict.dashboard.quickFixCta}
              </h2>
              <p className="mt-1 text-sm text-blue-100/80">
                {dict.dashboard.quickFixDesc}
              </p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-blue-300 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        <Link
          href="/tickets/new"
          className="group card flex items-start justify-between gap-4 p-6 transition-colors hover:border-navy-400 dark:hover:border-blue-500"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Ticket className="h-3.5 w-3.5" />
              Auto-Routing & SLA
            </div>
            <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
              {dict.dashboard.openTicketCta}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {dict.dashboard.openTicketDesc}
            </p>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-navy-700 dark:group-hover:text-blue-400" />
        </Link>
      </div>

      {/* Bottom Grid: Recent Tickets + Top Playbooks */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {dict.dashboard.recentTickets}
            </h3>
            <Link
              href={
                user.role === "EMPLOYEE" ? "/tickets" : "/workbench"
              }
              className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              {dict.dashboard.viewAllTickets}
            </Link>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {recentTickets.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                {dict.common.noResults}
              </div>
            ) : (
              recentTickets.map((t) => (
                <Link
                  key={t.id}
                  href={`/tickets/${t.id}`}
                  className="flex flex-col gap-2 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-navy-700 dark:text-blue-400">
                        {t.ticketNumber}
                      </span>
                      <StatusBadge status={t.status} />
                      <PriorityBadge priority={t.priority} />
                    </div>
                    <div className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {t.title}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <SlaBadge slaDueAt={t.slaDueAt} status={t.status} />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="card lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {dict.dashboard.popularPlaybooks}
            </h3>
            <Link
              href="/troubleshooter"
              className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              {dict.common.all}
            </Link>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {topPlaybooks.map((pb) => (
              <Link
                key={pb.id}
                href={`/troubleshooter/${pb.slug}`}
                className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-700 dark:bg-slate-800 dark:text-blue-400">
                    <CategoryIcon category={pb.category} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {locale === "ro" ? pb.titleRo : pb.titleEn}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {dict.categories[pb.category as ItCategory] ?? pb.category}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  {pb.deflectionCount}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
