"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Edit2,
  Eye,
  EyeOff,
  Globe,
  Tag,
  Trash2,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getPhase2Dict } from "@/lib/i18n/phase2";
import { CategoryIcon } from "@/components/ui/Badges";
import { MarkdownRenderer } from "@/components/kb/MarkdownRenderer";
import type { ItCategory, UserRole } from "@/types/domain";

export interface KbArticleDetailData {
  id: string;
  slug: string;
  category: string;
  titleRo: string;
  titleEn: string;
  summaryRo: string;
  summaryEn: string;
  contentRo: string;
  contentEn: string;
  tags: string[];
  isPublished: boolean;
  viewCount: number;
  author: { name: string } | null;
  updatedAt: string;
}

export function KbArticleClient({
  article: initialArticle,
  role,
}: {
  article: KbArticleDetailData;
  role: UserRole;
}) {
  const router = useRouter();
  const { locale, dict } = useLanguage();
  const p2 = getPhase2Dict(locale);
  const canEdit = role === "TECHNICIAN" || role === "ADMIN";

  const [article, setArticle] = useState(initialArticle);
  const [busy, setBusy] = useState(false);

  const togglePublish = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/kb/${article.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !article.isPublished }),
      });
      if (res.ok) {
        const json = await res.json();
        setArticle((prev) => ({
          ...prev,
          isPublished: json.data.isPublished,
        }));
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(p2.kb.confirmDelete)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/kb/${article.slug}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/kb");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/kb"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-700 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {p2.kb.backToKb}
        </Link>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={togglePublish}
              className="btn-secondary py-1.5 text-xs"
            >
              {article.isPublished ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  {p2.kb.unpublishBtn}
                </>
              ) : (
                <>
                  <Globe className="h-3.5 w-3.5" />
                  {p2.kb.publishBtn}
                </>
              )}
            </button>
            <Link
              href={`/kb/${article.slug}/edit`}
              className="btn-secondary py-1.5 text-xs"
            >
              <Edit2 className="h-3.5 w-3.5" />
              {dict.common.edit}
            </Link>
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              className="btn-danger py-1.5 text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {dict.common.delete}
            </button>
          </div>
        )}
      </div>

      <article className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-navy-50 px-2.5 py-1 font-semibold text-navy-800 dark:bg-slate-800 dark:text-blue-300">
            <CategoryIcon category={article.category} className="h-3.5 w-3.5" />
            {dict.categories[article.category as ItCategory] ?? article.category}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              article.isPublished
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
            }`}
          >
            {article.isPublished ? p2.kb.publishedBadge : p2.kb.draftBadge}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Eye className="h-3.5 w-3.5" />
            {article.viewCount} {p2.kb.views}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {locale === "ro" ? article.titleRo : article.titleEn}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {locale === "ro" ? article.summaryRo : article.summaryEn}
        </p>

        {article.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {article.tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                <Tag className="h-3 w-3" />
                {t}
              </span>
            ))}
          </div>
        )}

        <hr className="my-6 border-slate-200 dark:border-slate-800" />

        <MarkdownRenderer
          content={locale === "ro" ? article.contentRo : article.contentEn}
        />

        <div className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-400 dark:border-slate-800">
          {article.author ? `${article.author.name} · ` : ""}
          {dict.common.updatedAt}:{" "}
          {new Date(article.updatedAt).toLocaleDateString(
            locale === "ro" ? "ro-RO" : "en-GB",
            { dateStyle: "medium" }
          )}
        </div>
      </article>
    </div>
  );
}
