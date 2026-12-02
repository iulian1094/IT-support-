"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Ticket } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  AssetStatusBadge,
  CategoryIcon,
  PriorityBadge,
  SlaBadge,
  StatusBadge,
} from "@/components/ui/Badges";
import type { ItCategory, MarelviLocation } from "@/types/domain";

export interface AssetDetailData {
  id: string;
  assetTag: string;
  name: string;
  category: string;
  serialNumber: string;
  ipAddress: string | null;
  macAddress: string | null;
  location: string;
  warrantyExpiry: string | null;
  status: string;
  notes: string | null;
  assignedUser: {
    id: string;
    name: string;
    email: string;
    department: string;
  } | null;
  tickets: Array<{
    id: string;
    ticketNumber: string;
    title: string;
    priority: string;
    status: string;
    slaDueAt: string;
    createdAt: string;
    requester: { name: string };
    assignee: { name: string } | null;
  }>;
}

export function AssetDetailClient({ asset }: { asset: AssetDetailData }) {
  const { locale, dict } = useLanguage();

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(locale === "ro" ? "ro-RO" : "en-GB", {
      dateStyle: "medium",
    });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/assets"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-700 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {dict.common.back}
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold text-navy-700 dark:text-blue-400">
            {asset.assetTag}
          </span>
          <AssetStatusBadge status={asset.status} />
        </div>
      </div>

      {/* Device Specs Card */}
      <div className="card p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <CategoryIcon category={asset.category} className="h-4 w-4" />
          <span>
            {dict.categories[asset.category as ItCategory] ?? asset.category}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
          {asset.name}
        </h1>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
            <dt className="text-xs text-slate-500">{dict.assets.serialNumber}</dt>
            <dd className="mt-1 font-mono text-sm font-semibold">
              {asset.serialNumber}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
            <dt className="text-xs text-slate-500">{dict.assets.location}</dt>
            <dd className="mt-1 text-sm font-semibold">
              {dict.locations[asset.location as MarelviLocation] ??
                asset.location}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
            <dt className="text-xs text-slate-500">{dict.assets.assignedUser}</dt>
            <dd className="mt-1 text-sm font-semibold">
              {asset.assignedUser
                ? `${asset.assignedUser.name} (${asset.assignedUser.department})`
                : dict.assets.unassigned}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
            <dt className="text-xs text-slate-500">{dict.assets.ipAddress}</dt>
            <dd className="mt-1 font-mono text-sm font-semibold">
              {asset.ipAddress ?? "—"}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
            <dt className="text-xs text-slate-500">{dict.assets.macAddress}</dt>
            <dd className="mt-1 font-mono text-sm font-semibold">
              {asset.macAddress ?? "—"}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
            <dt className="text-xs text-slate-500">
              {dict.assets.warrantyExpiry}
            </dt>
            <dd className="mt-1 text-sm font-semibold">
              {asset.warrantyExpiry ? formatDate(asset.warrantyExpiry) : "—"}
            </dd>
          </div>
        </dl>

        {asset.notes && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
            <div className="text-xs font-semibold text-slate-500">
              {dict.assets.notes}
            </div>
            <p className="mt-1">{asset.notes}</p>
          </div>
        )}
      </div>

      {/* Linked Ticket History */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Ticket className="h-4 w-4 text-navy-700 dark:text-blue-400" />
            {dict.assets.linkedTickets} ({asset.tickets.length})
          </h2>
        </div>

        {asset.tickets.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            {dict.assets.noLinkedTickets}
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {asset.tickets.map((t) => (
              <Link
                key={t.id}
                href={`/tickets/${t.id}`}
                className="flex flex-col gap-2 px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-navy-700 dark:text-blue-400">
                      {t.ticketNumber}
                    </span>
                    <StatusBadge status={t.status} />
                    <PriorityBadge priority={t.priority} />
                  </div>
                  <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                    {t.title}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {t.requester.name} · {formatDate(t.createdAt)}
                  </div>
                </div>
                <SlaBadge slaDueAt={t.slaDueAt} status={t.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
