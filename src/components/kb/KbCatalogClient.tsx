"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Eye,
  Plus,
  Search,
  Tag,
  Terminal,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getPhase2Dict } from "@/lib/i18n/phase2";
import { CategoryIcon } from "@/components/ui/Badges";
import { CopyableCodeBlock } from "@/components/kb/MarkdownRenderer";
import { QUICK_COMMAND_CHEAT_SHEET } from "@/lib/kb/cheat-sheet";
import { IT_CATEGORIES, type ItCategory, type UserRole } from "@/types/domain";

export interface KbArticleCard {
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
  updatedAt: string;
}

export function KbCatalogClient({
  articles,
  role,
}: {
  articles: KbArticleCard[];
  role: UserRole;
}) {
  const { locale, dict } = useLanguage();
  const p2 = getPhase2Dict(locale);
  const canEdit = role === "TECHNICIAN" || role === "ADMIN";

  const [tab, setTab] = useState<"ARTICLES" | "CHEAT_SHEET">("ARTICLES");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("ALL");
  const [selectedTag, setSelectedTag] = useState<string>("ALL");

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const a of articles) {
      for (const t of a.tags) set.add(t);
    }
    return Array.from(set).sort();
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (category !== "ALL" && a.category !== category) return false;
      if (selectedTag !== "ALL" && !a.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return (
        a.titleRo.toLowerCase().includes(q) ||
        a.titleEn.toLowerCase().includes(q) ||
        a.summaryRo.toLowerCase().includes(q) ||
        a.summaryEn.toLowerCase().includes(q) ||
        a.contentRo.toLowerCase().includes(q) ||
        a.contentEn.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [articles, search, category, selectedTag]);

  const filteredCommands = useMemo(() => {
    const q = search.trim().toLowerCase();
    return QUICK_COMMAND_CHEAT_SHEET.filter((cmd) => {
      if (category !== "ALL" && cmd.category !== category) return false;
      if (!q) return true;
      return (
        cmd.titleRo.toLowerCase().includes(q) ||
        cmd.titleEn.toLowerCase().includes(q) ||
        cmd.descriptionRo.toLowerCase().includes(q) ||
        cmd.descriptionEn.toLowerCase().includes(q) ||
        cmd.command.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {p2.kb.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {p2.kb.subtitle}
          </p>
        </div>
        {canEdit && (
          <Link href="/kb/new" className="btn-primary">
            <Plus className="h-4 w-4" />
            {p2.kb.newArticle}
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setTab("ARTICLES")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
            tab === "ARTICLES"
              ? "border-navy-700 text-navy-800 dark:border-blue-500 dark:text-blue-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          {p2.kb.tabArticles} ({articles.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("CHEAT_SHEET")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
            tab === "CHEAT_SHEET"
              ? "border-navy-700 text-navy-800 dark:border-blue-500 dark:text-blue-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400"
          }`}
        >
          <Terminal className="h-4 w-4" />
          {p2.kb.tabCheatSheet} ({QUICK_COMMAND_CHEAT_SHEET.length})
        </button>
      </div>

      {/* Search & Category / Tag Filters */}
      <div className="card space-y-4 p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={p2.kb.searchPlaceholder}
              className="input-field pl-9"
            />
          </div>
          {tab === "ARTICLES" && (
            <div className="md:col-span-4">
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="input-field"
              >
                <option value="ALL">{p2.kb.allTags}</option>
                {allTags.map((t) => (
                  <option key={t} value={t}>
                    #{t}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory("ALL")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              category === "ALL"
                ? "bg-navy-800 text-white dark:bg-blue-600"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {dict.common.all}
          </button>
          {IT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-navy-800 text-white dark:bg-blue-600"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              <CategoryIcon category={cat} className="h-3.5 w-3.5" />
              {dict.categories[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Tab */}
      {tab === "ARTICLES" ? (
        filteredArticles.length === 0 ? (
          <div className="card p-10 text-center text-sm text-slate-500">
            {dict.common.noResults}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredArticles.map((art) => (
              <Link
                key={art.id}
                href={`/kb/${art.slug}`}
                className="group card flex flex-col justify-between p-5 transition-all hover:border-navy-400 hover:shadow-md dark:hover:border-blue-500"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-800 dark:bg-slate-800 dark:text-blue-300">
                      <CategoryIcon category={art.category} className="h-3.5 w-3.5" />
                      {dict.categories[art.category as ItCategory] ?? art.category}
                    </span>
                    <div className="flex items-center gap-2">
                      {!art.isPublished && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                          {p2.kb.draftBadge}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Eye className="h-3.5 w-3.5" />
                        {art.viewCount}
                      </span>
                    </div>
                  </div>

                  <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-navy-700 dark:text-white dark:group-hover:text-blue-400">
                    {locale === "ro" ? art.titleRo : art.titleEn}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {locale === "ro" ? art.summaryRo : art.summaryEn}
                  </p>
                </div>

                {art.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                    {art.tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <Tag className="h-2.5 w-2.5" />
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )
      ) : (
        /* Quick Command Cheat Sheet Tab */
        <div className="space-y-4">
          <div className="rounded-xl border border-navy-200 bg-navy-50/50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">
              {p2.kb.cheatSheetTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {p2.kb.cheatSheetSubtitle}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {filteredCommands.map((cmd) => (
              <div key={cmd.id} className="card p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-800 dark:bg-slate-800 dark:text-blue-300">
                    <CategoryIcon category={cmd.category} className="h-3.5 w-3.5" />
                    {dict.categories[cmd.category]}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {locale === "ro" ? cmd.titleRo : cmd.titleEn}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {locale === "ro" ? cmd.descriptionRo : cmd.descriptionEn}
                </p>
                <CopyableCodeBlock language={cmd.shell} code={cmd.command} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
