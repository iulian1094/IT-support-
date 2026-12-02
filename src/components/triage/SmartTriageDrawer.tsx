"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Cpu,
  LifeBuoy,
  Send,
  Sparkles,
  Ticket,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getPhase2Dict } from "@/lib/i18n/phase2";
import { CategoryIcon, PriorityBadge } from "@/components/ui/Badges";
import type { ItCategory } from "@/types/domain";
import type { TriageResult } from "@/lib/triage/engine";

export const TRIAGE_DRAFT_STORAGE_KEY = "marelvi_triage_draft";

interface ChatTurn {
  id: string;
  query: string;
  result: TriageResult;
}

export function SmartTriageDrawer() {
  const router = useRouter();
  const { locale, dict } = useLanguage();
  const p2 = getPhase2Dict(locale);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [error, setError] = useState<string | null>(null);

  const runQuery = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (trimmed.length < 3 || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, locale }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Triage request failed.");
        return;
      }
      setTurns((prev) => [
        ...prev,
        { id: `${Date.now()}`, query: trimmed, result: json.data },
      ]);
      setInput("");
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDraftTicket = (draft: TriageResult["ticketDraft"]) => {
    window.sessionStorage.setItem(
      TRIAGE_DRAFT_STORAGE_KEY,
      JSON.stringify(draft)
    );
    setOpen(false);
    router.push("/tickets/new?triage=1");
  };

  return (
    <>
      {/* Floating Action Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-xl ring-2 ring-blue-500/40 hover:bg-navy-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-all"
          aria-label={p2.triage.fabLabel}
        >
          <Sparkles className="h-4 w-4 text-blue-300 dark:text-white" />
          <span>{p2.triage.fabLabel}</span>
        </button>
      )}

      {/* Collapsible Side Drawer */}
      {open && (
        <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-navy-900 px-5 py-4 text-white dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold">{p2.triage.title}</h2>
                <p className="text-[11px] text-blue-200">{p2.triage.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-navy-800 hover:text-white"
              aria-label="Close Smart Triage"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {/* Greeting + Example Prompts */}
            <div className="rounded-xl bg-slate-100 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {p2.triage.greeting}
            </div>

            {turns.length === 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {p2.triage.examplesTitle}
                </div>
                {p2.triage.examples.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => runQuery(ex)}
                    className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-700 hover:border-navy-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-blue-500 transition-colors"
                  >
                    “{ex}”
                  </button>
                ))}
              </div>
            )}

            {/* Conversation Turns */}
            {turns.map((turn) => {
              const r = turn.result;
              return (
                <div key={turn.id} className="space-y-3">
                  {/* User bubble */}
                  <div className="ml-8 rounded-xl bg-navy-800 px-3.5 py-2.5 text-xs text-white dark:bg-blue-600">
                    {turn.query}
                  </div>

                  {/* Assistant triage card */}
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-700 dark:bg-slate-800/70">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-navy-100 px-2 py-0.5 text-[10px] font-bold text-navy-800 dark:bg-slate-700 dark:text-blue-300">
                        <CategoryIcon
                          category={r.detectedCategory}
                          className="h-3 w-3"
                        />
                        {dict.categories[r.detectedCategory as ItCategory] ??
                          r.detectedCategory}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <PriorityBadge priority={r.suggestedPriority} />
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                          <Cpu className="h-3 w-3" />
                          {r.engine === "gemini"
                            ? p2.triage.geminiBadge
                            : p2.triage.offlineBadge}{" "}
                          · {r.confidence}%
                        </span>
                      </div>
                    </div>

                    <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                      {r.summary}
                    </p>

                    {/* Recommended Playbook */}
                    {r.matchedPlaybook && (
                      <div className="rounded-lg border border-blue-200 bg-white p-3 dark:border-blue-900/60 dark:bg-slate-900">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                          {p2.triage.recommendedPlaybook}
                        </div>
                        <div className="mt-1 font-semibold text-slate-900 dark:text-white">
                          {locale === "ro"
                            ? r.matchedPlaybook.titleRo
                            : r.matchedPlaybook.titleEn}
                        </div>
                        <Link
                          href={`/troubleshooter/${r.matchedPlaybook.slug}`}
                          onClick={() => setOpen(false)}
                          className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-navy-800 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-700 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors"
                        >
                          <LifeBuoy className="h-3.5 w-3.5" />
                          {p2.triage.startGuidedFix}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}

                    {/* Related KB Articles */}
                    {r.matchedArticles.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          {p2.triage.relatedArticles}
                        </div>
                        {r.matchedArticles.map((art) => (
                          <Link
                            key={art.slug}
                            href={`/kb/${art.slug}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2 rounded-lg bg-white px-2.5 py-2 font-medium text-navy-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-slate-800"
                          >
                            <BookOpen className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">
                              {locale === "ro" ? art.titleRo : art.titleEn}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {/* 1-Click Create Pre-filled Ticket */}
                    <button
                      type="button"
                      onClick={() => handleCreateDraftTicket(r.ticketDraft)}
                      className="btn-secondary w-full py-2 text-xs"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      {p2.triage.createPrefilledTicket}
                    </button>
                  </div>
                </div>
              );
            })}

            {error && (
              <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                {error}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runQuery(input);
            }}
            className="border-t border-slate-200 p-3 dark:border-slate-800"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={p2.triage.placeholder}
                className="input-field flex-1 text-xs"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || input.trim().length < 3}
                className="btn-primary shrink-0 px-3"
                aria-label={p2.triage.send}
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
