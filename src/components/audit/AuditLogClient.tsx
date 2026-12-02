"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, Filter, History, RotateCcw } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  TICKET_ACTIVITY_TYPES,
  type TicketActivityType,
  type UserRole,
} from "@/types/domain";

export interface AuditEntry {
  id: string;
  actionType: string;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
  actor: { id: string; name: string; email: string; role: string };
  ticket: { id: string; ticketNumber: string; title: string; category: string };
}

interface ActorOption {
  id: string;
  name: string;
  role: string;
}

export function AuditLogClient({
  initialActivities,
  actors,
}: {
  initialActivities: AuditEntry[];
  actors: ActorOption[];
}) {
  const { locale, dict } = useLanguage();
  const [activities, setActivities] = useState<AuditEntry[]>(initialActivities);
  const [actorId, setActorId] = useState("ALL");
  const [actionType, setActionType] = useState("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);

  const applyFilters = async (
    nextActor = actorId,
    nextAction = actionType,
    nextFrom = from,
    nextTo = to
  ) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (nextActor !== "ALL") params.set("actorId", nextActor);
      if (nextAction !== "ALL") params.set("actionType", nextAction);
      if (nextFrom) params.set("from", nextFrom);
      if (nextTo) params.set("to", nextTo);

      const res = await fetch(`/api/audit?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setActivities(json.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setActorId("ALL");
    setActionType("ALL");
    setFrom("");
    setTo("");
    applyFilters("ALL", "ALL", "", "");
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(locale === "ro" ? "ro-RO" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          <History className="h-6 w-6 text-navy-700 dark:text-blue-400" />
          {locale === "ro"
            ? "Jurnal Global Audit & Activitate"
            : "Global Audit & Activity Log"}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {locale === "ro"
            ? "Trasabilitate completă pentru toate acțiunile din tichetele IT Marelvi Impex SRL (doar Administrator)."
            : "Complete audit trail of all IT ticket actions across Marelvi Impex SRL (Admin only)."}
        </p>
      </div>

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters();
        }}
        className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <select
          value={actorId}
          onChange={(e) => setActorId(e.target.value)}
          className="input-field"
        >
          <option value="ALL">
            {locale === "ro" ? "Actor: Toți" : "Actor: All"}
          </option>
          {actors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} ({dict.roles[a.role as UserRole] ?? a.role})
            </option>
          ))}
        </select>

        <select
          value={actionType}
          onChange={(e) => setActionType(e.target.value)}
          className="input-field"
        >
          <option value="ALL">
            {locale === "ro" ? "Acțiune: Toate" : "Action: All"}
          </option>
          {TICKET_ACTIVITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {dict.activityTypes[t]}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="input-field"
          aria-label="From date"
        />

        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="input-field"
          aria-label="To date"
        />

        <div className="flex gap-2">
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            <Filter className="h-4 w-4" />
            {dict.common.filter}
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="btn-secondary px-3"
            title={dict.common.reset}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Audit Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-4 py-3">
                  {locale === "ro" ? "Data / Ora" : "Timestamp"}
                </th>
                <th className="px-4 py-3">
                  {locale === "ro" ? "Utilizator" : "Actor"}
                </th>
                <th className="px-4 py-3">
                  {locale === "ro" ? "Acțiune" : "Action"}
                </th>
                <th className="px-4 py-3">{dict.tickets.ticketNumber}</th>
                <th className="px-4 py-3">
                  {locale === "ro" ? "Detalii Modificare" : "Change Details"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
              {activities.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    {dict.common.noResults}
                  </td>
                </tr>
              ) : (
                activities.map((act) => (
                  <tr
                    key={act.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDate(act.createdAt)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {act.actor.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {dict.roles[act.actor.role as UserRole] ?? act.actor.role}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800 dark:bg-slate-800 dark:text-blue-300">
                        {dict.activityTypes[
                          act.actionType as TicketActivityType
                        ] ?? act.actionType}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/tickets/${act.ticket.id}`}
                        className="font-mono text-xs font-bold text-navy-700 hover:underline dark:text-blue-400"
                      >
                        {act.ticket.ticketNumber}
                      </Link>
                      <div className="max-w-xs truncate text-xs text-slate-500">
                        {act.ticket.title}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {act.oldValue ? (
                        <>
                          <span className="text-slate-400">{act.oldValue}</span>{" "}
                          →{" "}
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {act.newValue}
                          </span>
                        </>
                      ) : (
                        <span className="font-medium">{act.newValue ?? "—"}</span>
                      )}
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
