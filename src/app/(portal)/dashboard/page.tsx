import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isTechOrAdmin } from "@/lib/auth/guards";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const staff = isTechOrAdmin(user.role);
  const ticketScope = staff ? {} : { requesterId: user.sub };

  const now = new Date();
  const warningHorizon = new Date(now.getTime() + 2 * 60 * 60 * 1000);

  const [
    openTickets,
    slaAtRisk,
    resolvedTickets,
    totalAssets,
    recentTickets,
    topPlaybooks,
  ] = await Promise.all([
    prisma.ticket.count({
      where: {
        ...ticketScope,
        status: { in: ["NEW", "IN_PROGRESS", "WAITING_ON_USER"] },
      },
    }),
    prisma.ticket.count({
      where: {
        ...ticketScope,
        status: { in: ["NEW", "IN_PROGRESS", "WAITING_ON_USER"] },
        slaDueAt: { lte: warningHorizon },
      },
    }),
    prisma.ticket.count({
      where: {
        ...ticketScope,
        status: { in: ["RESOLVED", "CLOSED"] },
      },
    }),
    prisma.asset.count(),
    prisma.ticket.findMany({
      where: ticketScope,
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        assignee: { select: { name: true } },
      },
    }),
    prisma.playbook.findMany({
      orderBy: { deflectionCount: "desc" },
      take: 5,
      select: {
        id: true,
        slug: true,
        category: true,
        titleRo: true,
        titleEn: true,
        deflectionCount: true,
      },
    }),
  ]);

  return (
    <DashboardClient
      user={user}
      stats={{ openTickets, slaAtRisk, resolvedTickets, totalAssets }}
      recentTickets={recentTickets.map((t) => ({
        id: t.id,
        ticketNumber: t.ticketNumber,
        title: t.title,
        category: t.category,
        priority: t.priority,
        status: t.status,
        slaDueAt: t.slaDueAt.toISOString(),
        createdAt: t.createdAt.toISOString(),
        assignee: t.assignee,
      }))}
      topPlaybooks={topPlaybooks}
    />
  );
}
