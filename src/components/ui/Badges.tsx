"use client";

import React from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  HardDrive,
  Laptop,
  Monitor,
  Network,
  Printer,
  Receipt,
  Router,
  Server,
  Shield,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { formatSlaDuration, getSlaStatus } from "@/lib/tickets/sla";
import type {
  AssetStatus,
  ItCategory,
  TicketPriority,
  TicketStatus,
} from "@/types/domain";

export function CategoryIcon({
  category,
  className = "h-4 w-4",
}: {
  category: string;
  className?: string;
}) {
  switch (category as ItCategory) {
    case "LAPTOPS":
      return <Laptop className={className} />;
    case "PCS":
      return <Monitor className={className} />;
    case "OFFICE_PRINTERS":
      return <Printer className={className} />;
    case "DATECS_PRINTERS":
      return <Receipt className={className} />;
    case "NETWORKS":
      return <Network className={className} />;
    case "ROUTERS":
      return <Router className={className} />;
    case "FIREWALLS":
      return <Shield className={className} />;
    case "SERVERS":
      return <Server className={className} />;
    case "DATA_STORAGE":
      return <HardDrive className={className} />;
    case "VIDEO_CAMERAS":
      return <Camera className={className} />;
    default:
      return <Monitor className={className} />;
  }
}

export function StatusBadge({ status }: { status: string }) {
  const { dict } = useLanguage();
  const styles: Record<string, string> = {
    NEW: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
    IN_PROGRESS:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    WAITING_ON_USER:
      "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
    RESOLVED:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    CLOSED: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  };
  const label = dict.statuses[status as TicketStatus] ?? status;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status] ?? styles.NEW}`}
    >
      {label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const { dict } = useLanguage();
  const styles: Record<string, string> = {
    LOW: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    MEDIUM: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
    HIGH: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
    CRITICAL:
      "bg-rose-100 text-rose-800 ring-1 ring-rose-600/20 dark:bg-rose-900/40 dark:text-rose-300",
  };
  const label = dict.priorities[priority as TicketPriority] ?? priority;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[priority] ?? styles.MEDIUM}`}
    >
      {label}
    </span>
  );
}

export function AssetStatusBadge({ status }: { status: string }) {
  const { dict } = useLanguage();
  const styles: Record<string, string> = {
    ACTIVE:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    IN_REPAIR:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    SPARE: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
    RETIRED: "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  };
  const label = dict.assetStatuses[status as AssetStatus] ?? status;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status] ?? styles.ACTIVE}`}
    >
      {label}
    </span>
  );
}

export function SlaBadge({
  slaDueAt,
  status,
}: {
  slaDueAt: string | Date;
  status: string;
}) {
  const { locale, dict } = useLanguage();
  const sla = getSlaStatus(slaDueAt, status);

  if (sla.state === "MET") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5" />
        {dict.tickets.slaMet}
      </span>
    );
  }

  if (sla.state === "BREACHED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-800 dark:bg-rose-950/70 dark:text-rose-300">
        <AlertTriangle className="h-3.5 w-3.5" />
        {dict.tickets.slaBreached} (-{formatSlaDuration(sla.remainingMs, locale)})
      </span>
    );
  }

  if (sla.state === "WARNING") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
        <Clock className="h-3.5 w-3.5" />
        {formatSlaDuration(sla.remainingMs, locale)} {dict.tickets.slaRemaining}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
      <Clock className="h-3.5 w-3.5" />
      {formatSlaDuration(sla.remainingMs, locale)} {dict.tickets.slaRemaining}
    </span>
  );
}
