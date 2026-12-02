"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Edit2,
  Eye,
  Info,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { AssetStatusBadge, CategoryIcon } from "@/components/ui/Badges";
import {
  ASSET_STATUSES,
  IT_CATEGORIES,
  MARELVI_LOCATIONS,
  type AssetStatus,
  type ItCategory,
  type MarelviLocation,
  type UserRole,
} from "@/types/domain";

export interface AssetRow {
  id: string;
  assetTag: string;
  name: string;
  category: string;
  serialNumber: string;
  ipAddress: string | null;
  macAddress: string | null;
  location: string;
  assignedUserId: string | null;
  assignedUser: { id: string; name: string; email: string } | null;
  warrantyExpiry: string | null;
  status: string;
  notes: string | null;
  ticketsCount: number;
}

interface UserOption {
  id: string;
  name: string;
  department: string;
}

const EMPTY_FORM = {
  assetTag: "",
  name: "",
  category: "LAPTOPS" as ItCategory,
  serialNumber: "",
  ipAddress: "",
  macAddress: "",
  location: "HQ_RADAUTI" as MarelviLocation,
  assignedUserId: "",
  warrantyExpiry: "",
  status: "ACTIVE" as AssetStatus,
  notes: "",
};

export function AssetRegistryClient({
  initialAssets,
  users,
  role,
}: {
  initialAssets: AssetRow[];
  users: UserOption[];
  role: UserRole;
}) {
  const router = useRouter();
  const { dict } = useLanguage();
  const canEdit = role === "TECHNICIAN" || role === "ADMIN";

  const [assets, setAssets] = useState<AssetRow[]>(initialAssets);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (categoryFilter !== "ALL" && a.category !== categoryFilter) return false;
      if (locationFilter !== "ALL" && a.location !== locationFilter) return false;
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.assetTag.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.serialNumber.toLowerCase().includes(q) ||
        (a.ipAddress?.toLowerCase().includes(q) ?? false) ||
        (a.assignedUser?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [assets, search, categoryFilter, locationFilter, statusFilter]);

  const reloadAssets = async () => {
    const res = await fetch("/api/assets");
    if (res.ok) {
      const json = await res.json();
      setAssets(
        json.data.map(
          (a: AssetRow & { _count?: { tickets: number } }) => ({
            ...a,
            ticketsCount: a._count?.tickets ?? 0,
          })
        )
      );
    }
    router.refresh();
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (asset: AssetRow) => {
    setEditingId(asset.id);
    setForm({
      assetTag: asset.assetTag,
      name: asset.name,
      category: asset.category as ItCategory,
      serialNumber: asset.serialNumber,
      ipAddress: asset.ipAddress ?? "",
      macAddress: asset.macAddress ?? "",
      location: asset.location as MarelviLocation,
      assignedUserId: asset.assignedUserId ?? "",
      warrantyExpiry: asset.warrantyExpiry
        ? asset.warrantyExpiry.slice(0, 10)
        : "",
      status: asset.status as AssetStatus,
      notes: asset.notes ?? "",
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const endpoint = editingId ? `/api/assets/${editingId}` : "/api/assets";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ipAddress: form.ipAddress || null,
          macAddress: form.macAddress || null,
          assignedUserId: form.assignedUserId || null,
          warrantyExpiry: form.warrantyExpiry || null,
          notes: form.notes || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save asset.");
        setSaving(false);
        return;
      }
      setModalOpen(false);
      await reloadAssets();
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(dict.assets.confirmDelete)) return;
    const res = await fetch(`/api/assets/${id}`, { method: "DELETE" });
    if (res.ok) {
      await reloadAssets();
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {dict.assets.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {dict.assets.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/export/assets?${new URLSearchParams({
              ...(categoryFilter !== "ALL" ? { category: categoryFilter } : {}),
              ...(locationFilter !== "ALL" ? { location: locationFilter } : {}),
              ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
              ...(search.trim() ? { q: search.trim() } : {}),
            }).toString()}`}
            className="btn-secondary"
          >
            Export CSV
          </a>
          {canEdit && (
            <button type="button" onClick={openCreate} className="btn-primary">
              <Plus className="h-4 w-4" />
              {dict.assets.addAsset}
            </button>
          )}
        </div>
      </div>

      {!canEdit && (
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Info className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
          {dict.assets.readOnlyBanner}
        </div>
      )}

      {/* Filters */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={dict.common.search}
            className="input-field pl-9"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field"
        >
          <option value="ALL">
            {dict.assets.category}: {dict.common.all}
          </option>
          {IT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {dict.categories[c]}
            </option>
          ))}
        </select>
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="input-field"
        >
          <option value="ALL">
            {dict.assets.location}: {dict.common.all}
          </option>
          {MARELVI_LOCATIONS.map((l) => (
            <option key={l} value={l}>
              {dict.locations[l]}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field"
        >
          <option value="ALL">
            {dict.assets.status}: {dict.common.all}
          </option>
          {ASSET_STATUSES.map((s) => (
            <option key={s} value={s}>
              {dict.assetStatuses[s]}
            </option>
          ))}
        </select>
      </div>

      {/* Assets Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-4 py-3">{dict.assets.assetTag}</th>
                <th className="px-4 py-3">{dict.assets.name}</th>
                <th className="px-4 py-3">{dict.assets.category}</th>
                <th className="px-4 py-3">{dict.assets.location}</th>
                <th className="px-4 py-3">{dict.assets.ipAddress}</th>
                <th className="px-4 py-3">{dict.assets.status}</th>
                <th className="px-4 py-3 text-right">{dict.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    {dict.common.noResults}
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr
                    key={a.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-bold">
                      <Link
                        href={`/assets/${a.id}`}
                        className="text-navy-700 hover:underline dark:text-blue-400"
                      >
                        {a.assetTag}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/assets/${a.id}`}
                        className="font-medium text-slate-900 hover:text-navy-700 dark:text-slate-100 dark:hover:text-blue-400"
                      >
                        {a.name}
                      </Link>
                      <div className="text-xs text-slate-500">
                        S/N: {a.serialNumber}
                        {a.assignedUser ? ` · ${a.assignedUser.name}` : ""}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <CategoryIcon category={a.category} className="h-3.5 w-3.5" />
                        {dict.categories[a.category as ItCategory] ?? a.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {dict.locations[a.location as MarelviLocation] ??
                        a.location}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {a.ipAddress ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <AssetStatusBadge status={a.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/assets/${a.id}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-700 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                          title={dict.common.view}
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {canEdit && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEdit(a)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-700 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                              title={dict.common.edit}
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(a.id)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                              title={dict.common.delete}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && canEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <h2 className="text-lg font-bold">
                {editingId ? dict.assets.editAsset : dict.assets.addAsset}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {dict.assets.assetTag} *
                  </label>
                  <input
                    required
                    value={form.assetTag}
                    onChange={(e) =>
                      setForm({ ...form, assetTag: e.target.value })
                    }
                    placeholder="MRV-LAP-010"
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {dict.assets.serialNumber} *
                  </label>
                  <input
                    required
                    value={form.serialNumber}
                    onChange={(e) =>
                      setForm({ ...form, serialNumber: e.target.value })
                    }
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  {dict.assets.name} *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {dict.assets.category} *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as ItCategory })
                    }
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
                  <label className="mb-1 block text-xs font-medium">
                    {dict.assets.location} *
                  </label>
                  <select
                    value={form.location}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        location: e.target.value as MarelviLocation,
                      })
                    }
                    className="input-field"
                  >
                    {MARELVI_LOCATIONS.map((l) => (
                      <option key={l} value={l}>
                        {dict.locations[l]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {dict.assets.status} *
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as AssetStatus })
                    }
                    className="input-field"
                  >
                    {ASSET_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {dict.assetStatuses[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {dict.assets.ipAddress}
                  </label>
                  <input
                    value={form.ipAddress}
                    onChange={(e) =>
                      setForm({ ...form, ipAddress: e.target.value })
                    }
                    placeholder="10.10.x.x"
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {dict.assets.macAddress}
                  </label>
                  <input
                    value={form.macAddress}
                    onChange={(e) =>
                      setForm({ ...form, macAddress: e.target.value })
                    }
                    placeholder="AA:BB:CC:DD:EE:FF"
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {dict.assets.assignedUser}
                  </label>
                  <select
                    value={form.assignedUserId}
                    onChange={(e) =>
                      setForm({ ...form, assignedUserId: e.target.value })
                    }
                    className="input-field"
                  >
                    <option value="">{dict.assets.unassigned}</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.department})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {dict.assets.warrantyExpiry}
                  </label>
                  <input
                    type="date"
                    value={form.warrantyExpiry}
                    onChange={(e) =>
                      setForm({ ...form, warrantyExpiry: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  {dict.assets.notes}
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="input-field"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  {dict.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary"
                >
                  {saving ? dict.common.loading : dict.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
