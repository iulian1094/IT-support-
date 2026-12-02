import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/guards";
import { AuditLogClient } from "@/components/audit/AuditLogClient";

export default async function AuditPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const [activities, actors] = await Promise.all([
    prisma.ticketActivity.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        actor: { select: { id: true, name: true, email: true, role: true } },
        ticket: {
          select: { id: true, ticketNumber: true, title: true, category: true },
        },
      },
    }),
    prisma.user.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, role: true },
    }),
  ]);

  return (
    <AuditLogClient
      actors={actors}
      initialActivities={activities.map((a) => ({
        id: a.id,
        actionType: a.actionType,
        oldValue: a.oldValue,
        newValue: a.newValue,
        createdAt: a.createdAt.toISOString(),
        actor: a.actor,
        ticket: a.ticket,
      }))}
    />
  );
}
