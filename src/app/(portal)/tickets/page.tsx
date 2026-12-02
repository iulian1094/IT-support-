import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isTechOrAdmin } from "@/lib/auth/guards";
import { TicketListClient } from "@/components/tickets/TicketListClient";

export default async function TicketsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const staff = isTechOrAdmin(user.role);
  const tickets = await prisma.ticket.findMany({
    where: staff ? {} : { requesterId: user.sub },
    orderBy: { createdAt: "desc" },
    include: {
      requester: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true } },
      asset: { select: { id: true, assetTag: true, name: true } },
    },
  });

  return (
    <TicketListClient
      mode="MY_TICKETS"
      tickets={tickets.map((t) => ({
        id: t.id,
        ticketNumber: t.ticketNumber,
        title: t.title,
        category: t.category,
        priority: t.priority,
        status: t.status,
        location: t.location,
        slaDueAt: t.slaDueAt.toISOString(),
        createdAt: t.createdAt.toISOString(),
        requester: t.requester,
        assignee: t.assignee,
        asset: t.asset,
      }))}
    />
  );
}
