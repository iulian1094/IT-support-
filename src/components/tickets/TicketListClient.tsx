"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { PlusCircle, Search } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  CategoryIcon,
  PriorityBadge,
  SlaBadge,
  StatusBadge,
} from "@/components/ui/Badges";
import {
  IT_CATEGORIES,
  MARELVI_LOCATIONS,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type ItCategory,
  type MarelviLocation,
} from "@/types/domain";

export interface TicketRowItem {
  id: string;
  ticketNumber: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  location: string;
  slaDueAt: string;
  createdAt: string;
  requester: { id: string; name: string };
  assignee: { id: string; name: string } | null;
  asset: { id: string; assetTag: string; name: string } | null;
}

export function TicketListClient({
  tickets,
  mode,
}: {
  tickets: TicketRowItem[];
  mode: "MY_TICKETS" | "WORKBENCH";
}) {
  const { dict } = useLanguage();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (priorityFilter !== "ALL" && t.priority !== priorityFilter)
        return false;
      if (categoryFilter !== "ALL" && t.category !== categoryFilter)
        return false;
      if (locationFilter !== "ALL" && t.location !== locationFilter)
        return false;
      if (!q) return true;
      return (
        t.ticketNumber.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.requester.name.toLowerCase().includes(q) ||
        (t.assignee?.name.toLowerCase().includes(q) ?? false) ||
        (t.asset?.assetTag.toLowerCase().includes(q) ?? false)
      );
    });
  }, [
    tickets,
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
    locationFilter,
  ]);

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setCategoryFilter("ALL");
    setLocationFilter("ALL");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {mode === "WORKBENCH"
              ? dict.tickets.workbenchTitle
              : dict.tickets.myTicketsTitle}
          </h1>
          {mode === "WORKBENCH" && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {dict.tickets.workbenchSubtitle}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/export/tickets?${new URLSearchParams({
              ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
              ...(priorityFilter !== "ALL" ? { priority: priorityFilter } : {}),
              ...(categoryFilter !== "ALL" ? { category: categoryFilter } : {}),
              ...(locationFilter !== "ALL" ? { location: locationFilter } : {}),
              ...(search.trim() ? { q: search.trim() } : {}),
            }).toString()}`}
            className="btn-secondary"
          >
            Export CSV
          </a>
          <Link href="/tickets/new" className="btn-primary">
            <PlusCircle className="h-4 w-4" />
            {dict.nav.newTicket}
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={dict.common.search}
            className="input-field pl-9"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field"
        >
          <option value="ALL">
            {dict.tickets.status}: {dict.common.all}
          </option>
          {TICKET_STATUSES.map((s) => (
            <option key={s} value={s}>
              {dict.statuses[s]}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="input-field"
        >
          <option value="ALL">
            {dict.tickets.priority}: {dict.common.all}
          </option>
          {TICKET_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {dict.priorities[p]}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field"
        >
          <option value="ALL">
            {dict.tickets.category}: {dict.common.all}
          </option>
          {IT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {dict.categories[c]}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="input-field"
          >
            <option value="ALL">
              {dict.tickets.location}: {dict.common.all}
            </option>
            {MARELVI_LOCATIONS.map((l) => (
              <option key={l} value={l}>
                {dict.locations[l]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={resetFilters}
            className="btn-secondary shrink-0 px-3"
          >
            {dict.common.reset}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-4 py-3">{dict.tickets.ticketNumber}</th>
                <th className="px-4 py-3">{dict.tickets.subject}</th>
                <th className="px-4 py-3">{dict.tickets.category}</th>
                <th className="px-4 py-3">{dict.tickets.priority}</th>
                <th className="px-4 py-3">{dict.tickets.status}</th>
                <th className="px-4 py-3">{dict.tickets.sla}</th>
                <th className="px-4 py-3">{dict.tickets.assignee}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    {dict.common.noResults}
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold">
                      <Link
                        href={`/tickets/${t.id}`}
                        className="text-navy-700 hover:underline dark:text-blue-400"
                      >
                        {t.ticketNumber}
                      </Link>
                    </td>
                    <td className="max-w-xs px-4 py-3">
                      <Link
                        href={`/tickets/${t.id}`}
                        className="block truncate font-medium text-slate-900 hover:text-navy-700 dark:text-slate-100 dark:hover:text-blue-400"
                      >
                        {t.title}
                      </Link>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {t.requester.name} ·{" "}
                        {dict.locations[t.location as MarelviLocation] ??
                          t.location}
                        {t.asset ? ` · ${t.asset.assetTag}` : ""}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <CategoryIcon category={t.category} className="h-3.5 w-3.5" />
                        {dict.categories[t.category as ItCategory] ?? t.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <SlaBadge slaDueAt={t.slaDueAt} status={t.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {t.assignee?.name ?? dict.tickets.unassigned}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
