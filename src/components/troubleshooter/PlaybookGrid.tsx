"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Search } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CategoryIcon } from "@/components/ui/Badges";
import { IT_CATEGORIES, type ItCategory } from "@/types/domain";

export interface PlaybookCardItem {
  id: string;
  category: string;
  slug: string;
  titleRo: string;
  titleEn: string;
  summaryRo: string;
  summaryEn: string;
  deflectionCount: number;
  stepsCount: number;
}

export function PlaybookGrid({ playbooks }: { playbooks: PlaybookCardItem[] }) {
  const { locale, dict } = useLanguage();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return playbooks.filter((pb) => {
      if (selectedCategory !== "ALL" && pb.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const catLabel = (
        dict.categories[pb.category as ItCategory] ?? pb.category
      ).toLowerCase();
      return (
        pb.titleRo.toLowerCase().includes(q) ||
        pb.titleEn.toLowerCase().includes(q) ||
        pb.summaryRo.toLowerCase().includes(q) ||
        pb.summaryEn.toLowerCase().includes(q) ||
        catLabel.includes(q)
      );
    });
  }, [playbooks, query, selectedCategory, dict.categories]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {dict.troubleshooter.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {dict.troubleshooter.subtitle}
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="card space-y-4 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.troubleshooter.searchPlaceholder}
            className="input-field pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              selectedCategory === "ALL"
                ? "bg-navy-800 text-white dark:bg-blue-600"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {dict.common.all} ({playbooks.length})
          </button>
          {IT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                selectedCategory === cat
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

      {/* Playbook Cards */}
      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          {dict.common.noResults}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((pb) => (
            <Link
              key={pb.id}
              href={`/troubleshooter/${pb.slug}`}
              className="group card flex flex-col justify-between p-5 transition-all hover:border-navy-400 hover:shadow-md dark:hover:border-blue-500"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-800 dark:bg-slate-800 dark:text-blue-300">
                    <CategoryIcon category={pb.category} className="h-3.5 w-3.5" />
                    {dict.categories[pb.category as ItCategory] ?? pb.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {pb.deflectionCount} {dict.troubleshooter.deflectedCount}
                  </span>
                </div>

                <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-navy-700 dark:text-white dark:group-hover:text-blue-400">
                  {locale === "ro" ? pb.titleRo : pb.titleEn}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {locale === "ro" ? pb.summaryRo : pb.summaryEn}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-navy-700 dark:border-slate-800 dark:text-blue-400">
                <span className="text-slate-500 dark:text-slate-400">
                  {pb.stepsCount} {dict.troubleshooter.stepsCount}
                </span>
                <span className="inline-flex items-center gap-1">
                  {dict.troubleshooter.startPlaybook}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
