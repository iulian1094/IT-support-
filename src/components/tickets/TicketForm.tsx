"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  FileUp,
  Info,
  Paperclip,
  Trash2,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ESCALATION_STORAGE_KEY } from "@/components/troubleshooter/GuidedWizard";
import {
  IT_CATEGORIES,
  MARELVI_LOCATIONS,
  TICKET_PRIORITIES,
  type ItCategory,
  type MarelviLocation,
  type TicketPriority,
} from "@/types/domain";
import type { TroubleshootingLogPayload } from "@/types/playbook";

interface AssetOption {
  id: string;
  assetTag: string;
  name: string;
  category: string;
  location: string;
}

export function TicketForm({ assets }: { assets: AssetOption[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, dict } = useLanguage();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ItCategory>("LAPTOPS");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [location, setLocation] = useState<MarelviLocation>("HQ_RADAUTI");
  const [assetId, setAssetId] = useState<string>("");
  const [files, setFiles] = useState<File[]>([]);
  const [escalationLog, setEscalationLog] =
    useState<TroubleshootingLogPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill if navigated from Guided Troubleshooter escalation or Smart Triage drawer
  useEffect(() => {
    if (searchParams.get("triage") === "1") {
      try {
        const rawDraft = window.sessionStorage.getItem("marelvi_triage_draft");
        if (rawDraft) {
          const draft = JSON.parse(rawDraft) as {
            title?: string;
            description?: string;
            category?: string;
            priority?: string;
          };
          if (draft.title) setTitle(draft.title);
          if (draft.description) setDescription(draft.description);
          if (
            draft.category &&
            IT_CATEGORIES.includes(draft.category as ItCategory)
          ) {
            setCategory(draft.category as ItCategory);
          }
          if (
            draft.priority &&
            TICKET_PRIORITIES.includes(draft.priority as TicketPriority)
          ) {
            setPriority(draft.priority as TicketPriority);
          }
          window.sessionStorage.removeItem("marelvi_triage_draft");
        }
      } catch {
        // Ignore malformed triage draft
      }
      return;
    }

    if (searchParams.get("escalated") !== "1") return;
    try {
      const raw = window.sessionStorage.getItem(ESCALATION_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as TroubleshootingLogPayload;
      setEscalationLog(parsed);
      if (IT_CATEGORIES.includes(parsed.category as ItCategory)) {
        setCategory(parsed.category as ItCategory);
      }
      const pbTitle =
        locale === "ro" ? parsed.playbookTitleRo : parsed.playbookTitleEn;
      setTitle(`[Escaladare] ${pbTitle}`.slice(0, 150));
      setDescription(
        locale === "ro"
          ? `Am parcurs ghidul "${parsed.playbookTitleRo}" (${parsed.steps.length} pași verificați), însă problema persistă și necesită intervenție IT.`
          : `I completed the guided playbook "${parsed.playbookTitleEn}" (${parsed.steps.length} steps verified), but the issue persists and requires IT assistance.`
      );
      if (
        parsed.category === "DATECS_PRINTERS" ||
        parsed.category === "SERVERS" ||
        parsed.category === "FIREWALLS"
      ) {
        setPriority("HIGH");
      }
    } catch {
      // Ignore malformed sessionStorage
    }
  }, [searchParams, locale]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...selected]);
    e.target.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("priority", priority);
      formData.append("location", location);
      if (assetId) formData.append("assetId", assetId);
      if (escalationLog) {
        formData.append(
          "troubleshootingLogJson",
          JSON.stringify(escalationLog)
        );
      }
      for (const file of files) {
        formData.append("files", file);
      }

      const res = await fetch("/api/tickets", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to create ticket.");
        setSubmitting(false);
        return;
      }

      window.sessionStorage.removeItem(ESCALATION_STORAGE_KEY);
      router.push(`/tickets/${json.data.id}`);
      router.refresh();
    } catch {
      setError("Network error while creating ticket.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/tickets"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-700 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {dict.common.back}
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {dict.tickets.newTicketTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {dict.tickets.newTicketSubtitle}
        </p>
      </div>

      {escalationLog && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="text-sm">
            <div className="font-semibold">
              {dict.tickets.troubleshootingAttached}
            </div>
            <div className="mt-1 text-xs opacity-80">
              {locale === "ro"
                ? escalationLog.playbookTitleRo
                : escalationLog.playbookTitleEn}{" "}
              ({escalationLog.steps.length} {dict.troubleshooter.stepsCount})
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-5 p-6">
        <div>
          <label className="mb-1.5 block text-sm font-medium">
            {dict.tickets.subject} *
          </label>
          <input
            type="text"
            required
            minLength={4}
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {dict.tickets.category} *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ItCategory)}
              className="input-field"
            >
              {IT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {dict.categories[cat]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {dict.tickets.priority} *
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
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {dict.tickets.location} *
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value as MarelviLocation)}
              className="input-field"
            >
              {MARELVI_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {dict.locations[loc]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {dict.tickets.asset}{" "}
              <span className="text-xs text-slate-400">
                ({dict.common.optional})
              </span>
            </label>
            <select
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className="input-field"
            >
              <option value="">{dict.tickets.noAsset}</option>
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.assetTag} — {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            {dict.tickets.description} *
          </label>
          <textarea
            required
            minLength={10}
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-field"
          />
        </div>

        {/* Multi-file Secure Upload */}
        <div>
          <label className="mb-1.5 block text-sm font-medium">
            {dict.tickets.attachments}
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center hover:border-navy-500 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-blue-500 transition-colors">
            <FileUp className="h-6 w-6 text-slate-400" />
            <span className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              {dict.tickets.uploadHint}
            </span>
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {files.length > 0 && (
            <ul className="mt-3 space-y-2">
              {files.map((file, idx) => (
                <li
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="flex items-center gap-2 truncate">
                    <Paperclip className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate font-medium">{file.name}</span>
                    <span className="text-slate-400">
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-slate-100 p-3 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
          <span>{dict.tickets.autoRoutingHint}</span>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Link href="/tickets" className="btn-secondary">
            {dict.common.cancel}
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
          >
            {submitting ? dict.tickets.submitting : dict.tickets.submitTicket}
          </button>
        </div>
      </form>
    </div>
  );
}
