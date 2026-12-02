"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  ShieldAlert,
  Terminal,
  Ticket,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CategoryIcon } from "@/components/ui/Badges";
import type { ItCategory } from "@/types/domain";
import type {
  PlaybookStep,
  TroubleshootingLogEntry,
  TroubleshootingLogPayload,
} from "@/types/playbook";

export interface PlaybookDetailData {
  id: string;
  category: string;
  slug: string;
  titleRo: string;
  titleEn: string;
  summaryRo: string;
  summaryEn: string;
  deflectionCount: number;
  steps: PlaybookStep[];
}

export const ESCALATION_STORAGE_KEY = "marelvi_escalation_payload";

export function GuidedWizard({ playbook }: { playbook: PlaybookDetailData }) {
  const router = useRouter();
  const { locale, dict } = useLanguage();

  const stepMap = useMemo(() => {
    const map = new Map<string, PlaybookStep>();
    for (const s of playbook.steps) map.set(s.id, s);
    return map;
  }, [playbook.steps]);

  const initialStepId = playbook.steps[0]?.id ?? "";
  const [currentStepId, setCurrentStepId] = useState<string>(initialStepId);
  const [history, setHistory] = useState<TroubleshootingLogEntry[]>([]);
  const [stepStack, setStepStack] = useState<string[]>([initialStepId]);
  const [startedAt] = useState<string>(() => new Date().toISOString());
  const [copied, setCopied] = useState(false);
  const [submittingDeflect, setSubmittingDeflect] = useState(false);
  const [deflectedDone, setDeflectedDone] = useState(false);
  const [deflectionCount, setDeflectionCount] = useState(
    playbook.deflectionCount
  );

  const currentStep = stepMap.get(currentStepId);

  const handleCopyCommand = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleAnswer = (answer: "YES" | "NO") => {
    if (!currentStep) return;
    const nextId =
      answer === "YES" ? currentStep.yesNextStepId : currentStep.noNextStepId;
    if (!nextId || !stepMap.has(nextId)) return;

    setHistory((prev) => [
      ...prev,
      {
        stepId: currentStep.id,
        stepTitleRo: currentStep.title.ro,
        stepTitleEn: currentStep.title.en,
        answer,
        timestamp: new Date().toISOString(),
      },
    ]);
    setStepStack((prev) => [...prev, nextId]);
    setCurrentStepId(nextId);
    setCopied(false);
  };

  const handleBack = () => {
    if (stepStack.length <= 1) return;
    const nextStack = stepStack.slice(0, -1);
    setStepStack(nextStack);
    setCurrentStepId(nextStack[nextStack.length - 1]);
    setHistory((prev) => prev.slice(0, -1));
    setCopied(false);
  };

  const handleRestart = () => {
    setCurrentStepId(initialStepId);
    setStepStack([initialStepId]);
    setHistory([]);
    setDeflectedDone(false);
    setCopied(false);
  };

  const handleIssueResolved = async () => {
    setSubmittingDeflect(true);
    try {
      const res = await fetch(`/api/playbooks/${playbook.slug}/deflect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stepsTaken: Math.max(1, history.length + 1) }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data?.playbook?.deflectionCount !== undefined) {
          setDeflectionCount(json.data.playbook.deflectionCount);
        } else {
          setDeflectionCount((c) => c + 1);
        }
        setDeflectedDone(true);
      }
    } finally {
      setSubmittingDeflect(false);
    }
  };

  const handleEscalate = () => {
    const finalHistory: TroubleshootingLogEntry[] = [
      ...history,
      ...(currentStep
        ? [
            {
              stepId: currentStep.id,
              stepTitleRo: currentStep.title.ro,
              stepTitleEn: currentStep.title.en,
              answer: "COMPLETED" as const,
              timestamp: new Date().toISOString(),
            },
          ]
        : []),
    ];

    const payload: TroubleshootingLogPayload = {
      playbookSlug: playbook.slug,
      playbookTitleRo: playbook.titleRo,
      playbookTitleEn: playbook.titleEn,
      category: playbook.category,
      startedAt,
      escalatedAt: new Date().toISOString(),
      steps: finalHistory,
    };

    window.sessionStorage.setItem(
      ESCALATION_STORAGE_KEY,
      JSON.stringify(payload)
    );
    router.push("/tickets/new?escalated=1");
  };

  if (!currentStep) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/troubleshooter"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-700 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          {dict.troubleshooter.backToCatalog}
        </Link>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-800 dark:bg-slate-800 dark:text-blue-300">
            <CategoryIcon category={playbook.category} className="h-3.5 w-3.5" />
            {dict.categories[playbook.category as ItCategory] ?? playbook.category}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {deflectionCount}
          </span>
        </div>
      </div>

      {/* Playbook Header */}
      <div className="card p-6">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          {locale === "ro" ? playbook.titleRo : playbook.titleEn}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {locale === "ro" ? playbook.summaryRo : playbook.summaryEn}
        </p>
      </div>

      {/* Deflection Completed Banner */}
      {deflectedDone ? (
        <div className="card border-emerald-200 bg-emerald-50/70 p-8 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-emerald-900 dark:text-emerald-200">
            {dict.troubleshooter.resolvedSuccessTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-emerald-800/80 dark:text-emerald-300/80">
            {dict.troubleshooter.resolvedSuccessBody}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/troubleshooter" className="btn-primary">
              {dict.troubleshooter.backToCatalog}
            </Link>
            <button
              type="button"
              onClick={handleRestart}
              className="btn-secondary"
            >
              <RotateCcw className="h-4 w-4" />
              {dict.troubleshooter.restartBtn}
            </button>
          </div>
        </div>
      ) : (
        /* Active Step Card */
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-3 dark:border-slate-800 dark:bg-slate-800/50">
            <span className="text-xs font-bold uppercase tracking-wider text-navy-700 dark:text-blue-400">
              {dict.troubleshooter.stepLabel} {stepStack.length}
            </span>
            <div className="flex items-center gap-2">
              {stepStack.length > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="text-xs font-medium text-slate-600 hover:text-navy-700 dark:text-slate-300"
                >
                  ← {dict.troubleshooter.previousStepBtn}
                </button>
              )}
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {dict.troubleshooter.restartBtn}
              </button>
            </div>
          </div>

          <div className="space-y-5 p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {currentStep.title[locale]}
            </h2>

            <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {currentStep.instruction[locale]}
            </div>

            {/* Copyable Command Block */}
            {currentStep.command && (
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100">
                <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                    <Terminal className="h-3.5 w-3.5 text-blue-400" />
                    <span>{currentStep.command.shell}</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-400">
                      {currentStep.command.label[locale]}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCommand(currentStep.command!.code)}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        {dict.common.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        {dict.common.copy}
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-emerald-300">
                  <code>{currentStep.command.code}</code>
                </pre>
              </div>
            )}

            {/* Safety Callout */}
            {currentStep.safetyNote && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider">
                    {dict.troubleshooter.safetyCallout}
                  </div>
                  <p className="mt-1 text-sm">{currentStep.safetyNote[locale]}</p>
                </div>
              </div>
            )}

            {/* Branching Decision or Terminal Action */}
            {!currentStep.isTerminal && currentStep.question ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {currentStep.question[locale]}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleAnswer("YES")}
                    className="btn-primary"
                  >
                    {currentStep.yesLabel?.[locale] ?? dict.common.yes}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnswer("NO")}
                    className="btn-secondary"
                  >
                    {currentStep.noLabel?.[locale] ?? dict.common.no}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
                {currentStep.outcome === "ESCALATE" && (
                  <div className="flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    {dict.troubleshooter.escalateBanner}
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={submittingDeflect}
                    onClick={handleIssueResolved}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {dict.troubleshooter.issueResolvedBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleEscalate}
                    className="btn-primary py-2.5"
                  >
                    <Ticket className="h-4 w-4" />
                    {dict.troubleshooter.escalateBtn}
                  </button>
                </div>
              </div>
            )}

            {/* Always-available footer actions */}
            {!currentStep.isTerminal && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  disabled={submittingDeflect}
                  onClick={handleIssueResolved}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {dict.troubleshooter.issueResolvedBtn}
                </button>
                <button
                  type="button"
                  onClick={handleEscalate}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 hover:underline dark:text-blue-400"
                >
                  <Ticket className="h-4 w-4" />
                  {dict.troubleshooter.escalateBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* History Breadcrumb Trail */}
      {history.length > 0 && (
        <div className="card p-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {dict.troubleshooter.pathTaken}
          </h3>
          <ol className="mt-3 space-y-2">
            {history.map((item, idx) => (
              <li
                key={`${item.stepId}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60"
              >
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {idx + 1}.{" "}
                  {locale === "ro" ? item.stepTitleRo : item.stepTitleEn}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    item.answer === "YES"
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300"
                      : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                  }`}
                >
                  {item.answer}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
