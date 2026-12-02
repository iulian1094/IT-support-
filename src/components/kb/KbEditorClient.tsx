"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Save } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getPhase2Dict } from "@/lib/i18n/phase2";
import { IT_CATEGORIES, type ItCategory } from "@/types/domain";

export interface KbEditorInitial {
  slug?: string;
  category: ItCategory;
  titleRo: string;
  titleEn: string;
  summaryRo: string;
  summaryEn: string;
  contentRo: string;
  contentEn: string;
  tags: string[];
  isPublished: boolean;
}

export function KbEditorClient({
  mode,
  initial,
  fromTicketNumber,
}: {
  mode: "CREATE" | "EDIT";
  initial: KbEditorInitial;
  fromTicketNumber?: string;
}) {
  const router = useRouter();
  const { locale, dict } = useLanguage();
  const p2 = getPhase2Dict(locale);

  const [category, setCategory] = useState<ItCategory>(initial.category);
  const [titleRo, setTitleRo] = useState(initial.titleRo);
  const [titleEn, setTitleEn] = useState(initial.titleEn);
  const [summaryRo, setSummaryRo] = useState(initial.summaryRo);
  const [summaryEn, setSummaryEn] = useState(initial.summaryEn);
  const [contentRo, setContentRo] = useState(initial.contentRo);
  const [contentEn, setContentEn] = useState(initial.contentEn);
  const [tagsInput, setTagsInput] = useState(initial.tags.join(", "));
  const [isPublished, setIsPublished] = useState(initial.isPublished);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    try {
      const endpoint =
        mode === "EDIT" && initial.slug ? `/api/kb/${initial.slug}` : "/api/kb";
      const method = mode === "EDIT" ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          titleRo,
          titleEn,
          summaryRo,
          summaryEn,
          contentRo,
          contentEn,
          tags,
          isPublished,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save KB article.");
        setSaving(false);
        return;
      }

      router.push(`/kb/${json.data.slug}`);
      router.refresh();
    } catch {
      setError("Network error while saving article.");
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/kb"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-700 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {p2.kb.backToKb}
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {mode === "EDIT" ? p2.kb.editArticle : p2.kb.newArticle}
        </h1>
      </div>

      {fromTicketNumber && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <span className="font-mono font-bold">{fromTicketNumber}</span> —{" "}
            {p2.kb.convertBanner}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-5 p-6">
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
              {IT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {dict.categories[c]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {p2.kb.tagsLabel}
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder={p2.kb.tagsPlaceholder}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {p2.kb.titleRo} *
            </label>
            <input
              required
              minLength={4}
              value={titleRo}
              onChange={(e) => setTitleRo(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {p2.kb.titleEn} *
            </label>
            <input
              required
              minLength={4}
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {p2.kb.summaryRo} *
            </label>
            <textarea
              required
              minLength={10}
              rows={2}
              value={summaryRo}
              onChange={(e) => setSummaryRo(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {p2.kb.summaryEn} *
            </label>
            <textarea
              required
              minLength={10}
              rows={2}
              value={summaryEn}
              onChange={(e) => setSummaryEn(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          {p2.kb.markdownHint}
        </p>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {p2.kb.contentRo} *
            </label>
            <textarea
              required
              minLength={20}
              rows={12}
              value={contentRo}
              onChange={(e) => setContentRo(e.target.value)}
              className="input-field font-mono text-xs"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {p2.kb.contentEn} *
            </label>
            <textarea
              required
              minLength={20}
              rows={12}
              value={contentEn}
              onChange={(e) => setContentEn(e.target.value)}
              className="input-field font-mono text-xs"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-navy-700"
          />
          {p2.kb.publishedBadge}
        </label>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Link href="/kb" className="btn-secondary">
            {dict.common.cancel}
          </Link>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? dict.common.loading : dict.common.save}
          </button>
        </div>
      </form>
    </div>
  );
}
