"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  HardDrive,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getPhase2Dict } from "@/lib/i18n/phase2";
import { CategoryIcon } from "@/components/ui/Badges";
import type {
  AnalyticsPayload,
  AnalyticsRange,
} from "@/lib/analytics/queries";
import {
  MARELVI_LOCATIONS,
  type ItCategory,
  type MarelviLocation,
} from "@/types/domain";

export function ExecutiveDashboardClient({
  initialData,
}: {
  initialData: AnalyticsPayload;
}) {
  const { locale, dict } = useLanguage();
  const p2 = getPhase2Dict(locale);

  const [data, setData] = useState<AnalyticsPayload>(initialData);
  const [range, setRange] = useState<AnalyticsRange>(initialData.range);
  const [location, setLocation] = useState<string>(initialData.location);
  const [loading, setLoading] = useState(false);

  const fetchFiltered = async (
    nextRange: AnalyticsRange,
    nextLocation: string
  ) => {
    setRange(nextRange);
    setLocation(nextLocation);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/analytics?range=${encodeURIComponent(nextRange)}&location=${encodeURIComponent(nextLocation)}`
      );
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const categoryChartData = data.byCategory.map((row) => ({
    ...row,
    label: (dict.categories[row.category as ItCategory] ?? row.category).slice(
      0,
      18
    ),
  }));

  const trendChartData = data.trend.map((row) => ({
    ...row,
    shortDate: row.date.slice(5), // MM-DD
  }));

  const rangeOptions: Array<{ value: AnalyticsRange; label: string }> = [
    { value: "7d", label: p2.analytics.range7d },
    { value: "30d", label: p2.analytics.range30d },
    { value: "90d", label: p2.analytics.range90d },
    { value: "all", label: p2.analytics.rangeAll },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header + Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {p2.analytics.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {p2.analytics.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            {rangeOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => fetchFiltered(opt.value, location)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  range === opt.value
                    ? "bg-navy-800 text-white dark:bg-blue-600"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            value={location}
            onChange={(e) => fetchFiltered(range, e.target.value)}
            className="input-field w-auto"
            aria-label={p2.analytics.locationFilter}
          >
            <option value="ALL">
              {p2.analytics.locationFilter}: {dict.common.all}
            </option>
            {MARELVI_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {dict.locations[loc]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 Executive KPI Cards */}
      <div
        className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 transition-opacity ${
          loading ? "opacity-60" : "opacity-100"
        }`}
      >
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {p2.analytics.kpiOpenTickets}
            </span>
            <AlertTriangle className="h-5 w-5 text-amber-500" />
          </div>
          <div className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
            {data.kpis.openTickets}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="rounded bg-rose-100 px-1.5 py-0.5 font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {data.kpis.openCritical} {dict.priorities.CRITICAL}
            </span>
            <span className="rounded bg-orange-100 px-1.5 py-0.5 font-semibold text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
              {data.kpis.openHigh} {dict.priorities.HIGH}
            </span>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {p2.analytics.kpiSlaCompliance}
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </div>
          <div className="mt-3 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {data.kpis.slaCompliancePct}%
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {data.kpis.resolvedCount} {p2.analytics.kpiResolvedBase}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {p2.analytics.kpiDeflectionRate}
            </span>
            <Sparkles className="h-5 w-5 text-blue-500" />
          </div>
          <div className="mt-3 text-3xl font-bold text-blue-600 dark:text-blue-400">
            {data.kpis.deflectionRatePct}%
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {data.kpis.deflectionCount} {p2.analytics.kpiDeflectionsCount}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {p2.analytics.kpiMttr}
            </span>
            <Clock className="h-5 w-5 text-indigo-500" />
          </div>
          <div className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
            {data.kpis.mttrHours}{" "}
            <span className="text-base font-medium text-slate-500">
              {p2.analytics.kpiMttrUnit}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {data.kpis.totalTicketsInRange} {dict.tickets.title.toLowerCase()}
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 30-Day Trend: Ticket Volume vs Self-Service Deflections */}
        <div className="card p-5 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {p2.analytics.chartTrendTitle}
            </h2>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trendChartData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="ticketsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="deflectFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis
                  dataKey="shortDate"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  minTickGap={18}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "0.75rem",
                    border: "1px solid #334155",
                    backgroundColor: "#0f172a",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Area
                  type="monotone"
                  dataKey="tickets"
                  name={p2.analytics.chartTicketsSeries}
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#ticketsFill)"
                />
                <Area
                  type="monotone"
                  dataKey="deflections"
                  name={p2.analytics.chartDeflectionsSeries}
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#deflectFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tickets by Category */}
        <div className="card p-5 lg:col-span-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">
            {p2.analytics.chartByCategory}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={120}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "0.75rem",
                    border: "1px solid #334155",
                    backgroundColor: "#0f172a",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="tickets"
                  name={p2.analytics.chartTicketsSeries}
                  fill="#1d4393"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Recurring Issues / Assets */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <HardDrive className="h-4 w-4 text-navy-700 dark:text-blue-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {p2.analytics.topAssetsTitle}
          </h2>
        </div>

        {data.topAssets.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            {p2.analytics.noAssetIncidents}
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {data.topAssets.map((asset) => (
              <Link
                key={asset.id}
                href={`/assets/${asset.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-50 text-navy-700 dark:bg-slate-800 dark:text-blue-400">
                    <CategoryIcon category={asset.category} className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-navy-700 dark:text-blue-400">
                        {asset.assetTag}
                      </span>
                      <span className="text-sm font-medium text-slate-900 dark:text-white">
                        {asset.name}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {dict.categories[asset.category as ItCategory] ??
                        asset.category}{" "}
                      ·{" "}
                      {dict.locations[asset.location as MarelviLocation] ??
                        asset.location}
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                  {asset.incidentCount} {p2.analytics.incidents}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
