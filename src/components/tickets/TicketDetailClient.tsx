"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  HardDrive,
  History,
  Lock,
  MessageSquare,
  Paperclip,
  Send,
  Upload,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  CategoryIcon,
  PriorityBadge,
  SlaBadge,
  StatusBadge,
} from "@/components/ui/Badges";
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type ItCategory,
  type MarelviLocation,
  type SessionUser,
  type TicketActivityType,
  type TicketPriority,
  type TicketStatus,
} from "@/types/domain";
import type { TroubleshootingLogPayload } from "@/types/playbook";

export interface TicketDetailData {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  location: string;
  slaDueAt: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  troubleshootingLogJson: string | null;
  requester: {
    id: string;
    name: string;
    email: string;
    department: string;
  };
  assignee: {
    id: string;
    name: string;
    email: string;
  } | null;
  asset: {
    id: string;
    assetTag: string;
    name: string;
    serialNumber: string;
    ipAddress: string | null;
  } | null;
  comments: Array<{
    id: string;
    body: string;
    isInternal: boolean;
    createdAt: string;
    author: { id: string; name: string; role: string };
  }>;
  attachments: Array<{
    id: string;
    originalName: string;
    storedName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: string;
    uploadedBy: { id: string; name: string };
  }>;
  activities: Array<{
    id: string;
    actionType: string;
    oldValue: string | null;
    newValue: string | null;
    createdAt: string;
    actor: { id: string; name: string; role: string };
  }>;
}

interface StaffMember {
  id: string;
  name: string;
  specialty: string | null;
}

export function TicketDetailClient({
  ticket: initialTicket,
  currentUser,
  staffMembers,
}: {
  ticket: TicketDetailData;
  currentUser: SessionUser;
  staffMembers: StaffMember[];
}) {
  const router = useRouter();
  const { locale, dict } = useLanguage();
  const isStaff =
    currentUser.role === "TECHNICIAN" || currentUser.role === "ADMIN";

  const [ticket, setTicket] = useState(initialTicket);
  const [status, setStatus] = useState<TicketStatus>(
    initialTicket.status as TicketStatus
  );
  const [priority, setPriority] = useState<TicketPriority>(
    initialTicket.priority as TicketPriority
  );
  const [assigneeId, setAssigneeId] = useState<string>(
    initialTicket.assignee?.id ?? ""
  );
  const [savingProps, setSavingProps] = useState(false);

  const [commentBody, setCommentBody] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [postingComment, setPostingComment] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const troubleshootingLog: TroubleshootingLogPayload | null = React.useMemo(() => {
    if (!ticket.troubleshootingLogJson) return null;
    try {
      return JSON.parse(ticket.troubleshootingLogJson);
    } catch {
      return null;
    }
  }, [ticket.troubleshootingLogJson]);

  const refreshTicket = async () => {
    const res = await fetch(`/api/tickets/${ticket.id}`);
    if (res.ok) {
      const json = await res.json();
      setTicket(json.data);
      setStatus(json.data.status);
      setPriority(json.data.priority);
      setAssigneeId(json.data.assignee?.id ?? "");
    }
    router.refresh();
  };

  const handleUpdateProperties = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProps(true);
    setFeedbackError(null);
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          assigneeId: assigneeId || null,
        }),
      });
      if (!res.ok) {
        const json = await res.json();
        setFeedbackError(json.error || "Update failed.");
      } else {
        await refreshTicket();
      }
    } finally {
      setSavingProps(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setPostingComment(true);
    setFeedbackError(null);
    try {
      const res = await fetch(`/api/tickets/${ticket.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body: commentBody,
          isInternal: isStaff ? isInternal : false,
        }),
      });
      if (!res.ok) {
        const json = await res.json();
        setFeedbackError(json.error || "Could not post comment.");
      } else {
        setCommentBody("");
        await refreshTicket();
      }
    } finally {
      setPostingComment(false);
    }
  };

  const handleUploadMore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setUploadingFile(true);
    setFeedbackError(null);
    try {
      const formData = new FormData();
      for (const f of Array.from(e.target.files)) {
        formData.append("files", f);
      }
      const res = await fetch(`/api/tickets/${ticket.id}/attachments`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const json = await res.json();
        setFeedbackError(json.error || "Upload failed.");
      } else {
        await refreshTicket();
      }
    } finally {
      setUploadingFile(false);
      e.target.value = "";
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(locale === "ro" ? "ro-RO" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={isStaff ? "/workbench" : "/tickets"}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-700 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {dict.common.back}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {isStaff &&
            (ticket.status === "RESOLVED" || ticket.status === "CLOSED") && (
              <Link
                href={`/kb/new?fromTicketId=${ticket.id}`}
                className="btn-secondary py-1.5 text-xs"
              >
                {locale === "ro"
                  ? "Convertește în Articol KB"
                  : "Convert Resolution to KB Article"}
              </Link>
            )}
          <span className="font-mono text-sm font-bold text-navy-700 dark:text-blue-400">
            {ticket.ticketNumber}
          </span>
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
          <SlaBadge slaDueAt={ticket.slaDueAt} status={ticket.status} />
        </div>
      </div>

      {feedbackError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          {feedbackError}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Description, Troubleshooting Log, Attachments, Comments */}
        <div className="space-y-6 lg:col-span-8">
          <div className="card p-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <CategoryIcon category={ticket.category} className="h-4 w-4" />
              <span>
                {dict.categories[ticket.category as ItCategory] ??
                  ticket.category}
              </span>
              <span>·</span>
              <span>
                {dict.locations[ticket.location as MarelviLocation] ??
                  ticket.location}
              </span>
              <span>·</span>
              <span>{formatDate(ticket.createdAt)}</span>
            </div>
            <h1 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
              {ticket.title}
            </h1>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {ticket.description}
            </p>
          </div>

          {/* Escalated Guided Troubleshooting Log */}
          {troubleshootingLog && (
            <div className="card border-blue-200 bg-blue-50/40 p-5 dark:border-blue-900/60 dark:bg-blue-950/20">
              <h2 className="text-sm font-bold text-navy-800 dark:text-blue-300">
                {dict.tickets.troubleshootingHistory}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {locale === "ro"
                  ? troubleshootingLog.playbookTitleRo
                  : troubleshootingLog.playbookTitleEn}
              </p>
              <ol className="mt-3 space-y-1.5">
                {troubleshootingLog.steps.map((s, idx) => (
                  <li
                    key={`${s.stepId}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs shadow-sm dark:bg-slate-900"
                  >
                    <span>
                      {idx + 1}.{" "}
                      {locale === "ro" ? s.stepTitleRo : s.stepTitleEn}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-semibold dark:bg-slate-800">
                      {s.answer}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Secure Attachments */}
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <Paperclip className="h-4 w-4 text-slate-500" />
                {dict.tickets.attachments} ({ticket.attachments.length})
              </h2>
              <label className="btn-secondary cursor-pointer py-1.5 text-xs">
                <Upload className="h-3.5 w-3.5" />
                {uploadingFile
                  ? dict.common.loading
                  : dict.tickets.uploadMoreFiles}
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp,application/pdf"
                  onChange={handleUploadMore}
                  className="hidden"
                />
              </label>
            </div>

            {ticket.attachments.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                {dict.common.noResults}
              </p>
            ) : (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {ticket.attachments.map((att) => (
                  <li
                    key={att.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">
                        {att.originalName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {(att.sizeBytes / 1024).toFixed(1)} KB ·{" "}
                        {att.uploadedBy.name}
                      </div>
                    </div>
                    <a
                      href={`/api/uploads/${att.storedName}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-md bg-white px-2 py-1 font-semibold text-navy-700 shadow-sm hover:bg-slate-100 dark:bg-slate-900 dark:text-blue-400"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {dict.common.view}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Comments (Public vs Internal) */}
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <MessageSquare className="h-4 w-4 text-slate-500" />
              {dict.tickets.commentsTitle} ({ticket.comments.length})
            </h2>

            <div className="mt-4 space-y-3">
              {ticket.comments.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-xl border p-4 text-sm ${
                    c.isInternal
                      ? "border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30"
                      : "border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {c.author.name}
                      </span>
                      {c.isInternal && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-900 dark:text-amber-200">
                          <Lock className="h-3 w-3" />
                          {dict.tickets.internalBadge}
                        </span>
                      )}
                    </div>
                    <span className="text-slate-500">
                      {formatDate(c.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-slate-700 dark:text-slate-200">
                    {c.body}
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={handlePostComment} className="mt-5 space-y-3">
              {isStaff && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsInternal(false)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      !isInternal
                        ? "bg-navy-800 text-white dark:bg-blue-600"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {dict.tickets.publicReply}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsInternal(true)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isInternal
                        ? "bg-amber-600 text-white"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    {dict.tickets.internalNote}
                  </button>
                </div>
              )}
              <textarea
                rows={3}
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder={dict.tickets.addCommentPlaceholder}
                className="input-field"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={postingComment || !commentBody.trim()}
                  className="btn-primary"
                >
                  <Send className="h-4 w-4" />
                  {dict.tickets.postComment}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Ticket Metadata, Tech Controls & Activity Timeline */}
        <div className="space-y-6 lg:col-span-4">
          {/* Technician Controls */}
          {isStaff && (
            <form onSubmit={handleUpdateProperties} className="card space-y-4 p-5">
              <h2 className="text-sm font-bold">{dict.tickets.updateProperties}</h2>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">
                  {dict.tickets.status}
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TicketStatus)}
                  className="input-field"
                >
                  {TICKET_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {dict.statuses[s]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">
                  {dict.tickets.priority}
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TicketPriority)}
                  className="input-field"
                >
                  {TICKET_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {dict.priorities[p]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">
                  {dict.tickets.assignee}
                </label>
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="input-field"
                >
                  <option value="">{dict.tickets.unassigned}</option>
                  {staffMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} {m.specialty ? `(${m.specialty})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={savingProps}
                className="btn-primary w-full"
              >
                {savingProps ? dict.common.loading : dict.common.save}
              </button>
            </form>
          )}

          {/* Metadata Card */}
          <div className="card space-y-3 p-5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{dict.tickets.requester}</span>
              <span className="font-medium text-right">
                {ticket.requester.name}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{dict.tickets.assignee}</span>
              <span className="font-medium text-right">
                {ticket.assignee?.name ?? dict.tickets.unassigned}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{dict.tickets.sla}</span>
              <span className="text-right text-xs font-medium">
                {formatDate(ticket.slaDueAt)}
              </span>
            </div>

            {ticket.asset && (
              <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                <div className="text-xs font-semibold uppercase text-slate-400">
                  {dict.tickets.asset}
                </div>
                <Link
                  href={`/assets/${ticket.asset.id}`}
                  className="mt-1.5 flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 text-xs hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800"
                >
                  <HardDrive className="h-4 w-4 text-navy-700 dark:text-blue-400" />
                  <div className="min-w-0">
                    <div className="font-mono font-bold text-navy-700 dark:text-blue-400">
                      {ticket.asset.assetTag}
                    </div>
                    <div className="truncate text-slate-600 dark:text-slate-300">
                      {ticket.asset.name}
                    </div>
                  </div>
                </Link>
              </div>
            )}
          </div>

          {/* Chronological Activity Timeline (Audit Trail) */}
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <History className="h-4 w-4 text-slate-500" />
              {dict.tickets.activityTimeline}
            </h2>
            <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4 dark:border-slate-800">
              {ticket.activities.map((act) => (
                <li key={act.id} className="relative text-xs">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-blue-600 ring-4 ring-white dark:ring-slate-900" />
                  <div className="font-semibold text-slate-800 dark:text-slate-200">
                    {dict.activityTypes[act.actionType as TicketActivityType] ??
                      act.actionType}
                  </div>
                  {(act.oldValue || act.newValue) && (
                    <div className="mt-0.5 text-slate-600 dark:text-slate-400">
                      {act.oldValue ? `${act.oldValue} → ` : ""}
                      <span className="font-medium text-slate-900 dark:text-slate-200">
                        {act.newValue}
                      </span>
                    </div>
                  )}
                  <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" />
                    {act.actor.name} · {formatDate(act.createdAt)}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
