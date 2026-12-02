"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Globe,
  KeyRound,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  Wrench,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";

const DEMO_ACCOUNTS = [
  {
    role: "ADMIN" as const,
    email: "admin@marelvi.ro",
    password: "MarelviAdmin2026!",
    badgeColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300",
    icon: ShieldCheck,
  },
  {
    role: "TECHNICIAN" as const,
    email: "tech@marelvi.ro",
    password: "MarelviTech2026!",
    badgeColor: "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300",
    icon: Wrench,
  },
  {
    role: "EMPLOYEE" as const,
    email: "employee@marelvi.ro",
    password: "MarelviUser2026!",
    badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300",
    icon: UserCheck,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { locale, dict, toggleLocale } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setError(dict.auth.invalidCredentials);
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(dict.auth.invalidCredentials);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-gradient-to-br from-navy-950 via-navy-900 to-slate-900 px-4 py-8 text-slate-100">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="text-base font-bold tracking-wide text-white">
              {dict.brand.company}
            </div>
            <div className="text-xs text-blue-300">{dict.brand.portalTitle}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
          >
            <Globe className="h-3.5 w-3.5" />
            {locale.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white/20 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="mx-auto my-8 grid w-full max-w-5xl gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left Branding & Demo Accounts */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <span className="inline-flex items-center rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-400/30">
              Rădăuți · România · Internal IT Operations
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {dict.brand.portalTitle}
            </h1>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              {dict.brand.tagline}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <KeyRound className="h-4 w-4 text-blue-400" />
              {dict.auth.demoAccountsTitle}
            </div>
            <p className="mt-1 text-xs text-slate-300">
              {dict.auth.demoAccountsHint}
            </p>

            <div className="mt-4 space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.password);
                      setError(null);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-navy-950/70 px-4 py-3 text-left hover:border-blue-400/60 hover:bg-navy-800/80 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4 text-blue-400" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">
                            {dict.roles[acc.role]}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${acc.badgeColor}`}
                          >
                            {acc.role}
                          </span>
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-slate-300">
                          {acc.email} · {acc.password}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-lg bg-blue-600/20 px-2.5 py-1 text-xs font-medium text-blue-300">
                      {dict.auth.useAccount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sign-in Form */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:p-8">
            <h2 className="text-xl font-bold">{dict.auth.loginTitle}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {dict.auth.loginSubtitle}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {dict.auth.email}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nume@marelvi.ro"
                    className="input-field pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {dict.auth.password}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="input-field pl-9"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-2.5"
              >
                {loading ? dict.auth.signingIn : dict.auth.signIn}
              </button>
            </form>
          </div>
        </div>
      </div>

      <footer className="mx-auto w-full max-w-5xl text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Marelvi Impex SRL · Internal IT Support Platform
      </footer>
    </div>
  );
}
