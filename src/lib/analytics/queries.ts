import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { IT_CATEGORIES, type MarelviLocation } from "@/types/domain";

export type AnalyticsRange = "7d" | "30d" | "90d" | "all";

export interface AnalyticsPayload {
  range: AnalyticsRange;
  location: string;
  kpis: {
    openTickets: number;
    openCritical: number;
    openHigh: number;
    totalTicketsInRange: number;
    resolvedCount: number;
    slaCompliancePct: number;
    deflectionCount: number;
    deflectionRatePct: number;
    mttrHours: number;
  };
  byCategory: Array<{
    category: string;
    tickets: number;
    deflections: number;
  }>;
  trend: Array<{
    date: string;
    tickets: number;
    deflections: number;
  }>;
  topAssets: Array<{
    id: string;
    assetTag: string;
    name: string;
    category: string;
    location: string;
    incidentCount: number;
  }>;
}

function getRangeStart(range: AnalyticsRange): Date | null {
  const now = new Date();
  switch (range) {
    case "7d":
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case "30d":
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case "90d":
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case "all":
      return null;
  }
}

function formatDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function getExecutiveAnalytics(
  range: AnalyticsRange = "30d",
  location: string = "ALL"
): Promise<AnalyticsPayload> {
  const rangeStart = getRangeStart(range);

  const ticketWhere: Prisma.TicketWhereInput = {};
  if (rangeStart) {
    ticketWhere.createdAt = { gte: rangeStart };
  }
  if (location && location !== "ALL") {
    ticketWhere.location = location as MarelviLocation;
  }

  const deflectionWhere: Prisma.DeflectionEventWhereInput = {};
  if (rangeStart) {
    deflectionWhere.createdAt = { gte: rangeStart };
  }

  const [tickets, deflections] = await Promise.all([
    prisma.ticket.findMany({
      where: ticketWhere,
      select: {
        id: true,
        category: true,
        priority: true,
        status: true,
        location: true,
        slaDueAt: true,
        createdAt: true,
        resolvedAt: true,
        assetId: true,
        asset: {
          select: {
            id: true,
            assetTag: true,
            name: true,
            category: true,
            location: true,
          },
        },
      },
    }),
    prisma.deflectionEvent.findMany({
      where: deflectionWhere,
      select: {
        id: true,
        category: true,
        createdAt: true,
      },
    }),
  ]);

  // 1. Open tickets breakdown
  const openStatuses = new Set(["NEW", "IN_PROGRESS", "WAITING_ON_USER"]);
  let openTickets = 0;
  let openCritical = 0;
  let openHigh = 0;

  // 2. SLA compliance & MTTR
  let resolvedCount = 0;
  let slaMetCount = 0;
  let totalResolutionMs = 0;

  // Category & Asset maps
  const categoryTicketMap = new Map<string, number>();
  const categoryDeflectionMap = new Map<string, number>();
  for (const c of IT_CATEGORIES) {
    categoryTicketMap.set(c, 0);
    categoryDeflectionMap.set(c, 0);
  }

  const assetIncidentMap = new Map<
    string,
    {
      id: string;
      assetTag: string;
      name: string;
      category: string;
      location: string;
      incidentCount: number;
    }
  >();

  for (const t of tickets) {
    if (openStatuses.has(t.status)) {
      openTickets++;
      if (t.priority === "CRITICAL") openCritical++;
      if (t.priority === "HIGH") openHigh++;
    }

    if ((t.status === "RESOLVED" || t.status === "CLOSED") && t.resolvedAt) {
      resolvedCount++;
      if (t.resolvedAt.getTime() <= t.slaDueAt.getTime()) {
        slaMetCount++;
      }
      totalResolutionMs += Math.max(
        0,
        t.resolvedAt.getTime() - t.createdAt.getTime()
      );
    }

    categoryTicketMap.set(
      t.category,
      (categoryTicketMap.get(t.category) ?? 0) + 1
    );

    if (t.asset) {
      const existing = assetIncidentMap.get(t.asset.id);
      if (existing) {
        existing.incidentCount++;
      } else {
        assetIncidentMap.set(t.asset.id, {
          ...t.asset,
          incidentCount: 1,
        });
      }
    }
  }

  for (const d of deflections) {
    categoryDeflectionMap.set(
      d.category,
      (categoryDeflectionMap.get(d.category) ?? 0) + 1
    );
  }

  const slaCompliancePct =
    resolvedCount > 0 ? Math.round((slaMetCount / resolvedCount) * 1000) / 10 : 100;

  const totalVolume = tickets.length + deflections.length;
  const deflectionRatePct =
    totalVolume > 0
      ? Math.round((deflections.length / totalVolume) * 1000) / 10
      : 0;

  const mttrHours =
    resolvedCount > 0
      ? Math.round((totalResolutionMs / resolvedCount / (1000 * 60 * 60)) * 10) / 10
      : 0;

  // Build daily trend series (always 30 days for 30d/all, 7 for 7d, 90 for 90d)
  const trendDays = range === "7d" ? 7 : range === "90d" ? 90 : 30;
  const dayBuckets = new Map<string, { tickets: number; deflections: number }>();
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let i = trendDays - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    dayBuckets.set(formatDayKey(d), { tickets: 0, deflections: 0 });
  }

  for (const t of tickets) {
    const key = formatDayKey(t.createdAt);
    const bucket = dayBuckets.get(key);
    if (bucket) bucket.tickets++;
  }

  for (const d of deflections) {
    const key = formatDayKey(d.createdAt);
    const bucket = dayBuckets.get(key);
    if (bucket) bucket.deflections++;
  }

  const trend = Array.from(dayBuckets.entries()).map(([date, counts]) => ({
    date,
    tickets: counts.tickets,
    deflections: counts.deflections,
  }));

  const byCategory = IT_CATEGORIES.map((category) => ({
    category,
    tickets: categoryTicketMap.get(category) ?? 0,
    deflections: categoryDeflectionMap.get(category) ?? 0,
  }));

  const topAssets = Array.from(assetIncidentMap.values())
    .sort((a, b) => b.incidentCount - a.incidentCount)
    .slice(0, 8);

  return {
    range,
    location,
    kpis: {
      openTickets,
      openCritical,
      openHigh,
      totalTicketsInRange: tickets.length,
      resolvedCount,
      slaCompliancePct,
      deflectionCount: deflections.length,
      deflectionRatePct,
      mttrHours,
    },
    byCategory,
    trend,
    topAssets,
  };
}
