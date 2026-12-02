import React from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isTechOrAdmin } from "@/lib/auth/guards";
import { TicketDetailClient } from "@/components/tickets/TicketDetailClient";

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const staff = isTechOrAdmin(user.role);

  const [ticket, staffMembers] = await Promise.all([
    prisma.ticket.findUnique({
      where: { id },
      include: {
        requester: {
          select: { id: true, name: true, email: true, department: true },
        },
        assignee: {
          select: { id: true, name: true, email: true },
        },
        asset: {
          select: {
            id: true,
            assetTag: true,
            name: true,
            serialNumber: true,
            ipAddress: true,
          },
        },
        comments: {
          where: staff ? undefined : { isInternal: false },
          orderBy: { createdAt: "asc" },
          include: {
            author: { select: { id: true, name: true, role: true } },
          },
        },
        attachments: {
          orderBy: { createdAt: "asc" },
          include: {
            uploadedBy: { select: { id: true, name: true } },
          },
        },
        activities: {
          orderBy: { createdAt: "asc" },
          include: {
            actor: { select: { id: true, name: true, role: true } },
          },
        },
      },
    }),
    staff
      ? prisma.user.findMany({
          where: { role: { in: ["TECHNICIAN", "ADMIN"] } },
          orderBy: { name: "asc" },
          select: { id: true, name: true, specialty: true },
        })
      : Promise.resolve([]),
  ]);

  if (!ticket) notFound();
  if (!staff && ticket.requesterId !== user.sub) {
    redirect("/tickets");
  }

  return (
    <TicketDetailClient
      currentUser={user}
      staffMembers={staffMembers}
      ticket={{
        id: ticket.id,
        ticketNumber: ticket.ticketNumber,
        title: ticket.title,
        description: ticket.description,
        category: ticket.category,
        priority: ticket.priority,
        status: ticket.status,
        location: ticket.location,
        slaDueAt: ticket.slaDueAt.toISOString(),
        createdAt: ticket.createdAt.toISOString(),
        updatedAt: ticket.updatedAt.toISOString(),
        resolvedAt: ticket.resolvedAt ? ticket.resolvedAt.toISOString() : null,
        troubleshootingLogJson: ticket.troubleshootingLogJson,
        requester: ticket.requester,
        assignee: ticket.assignee,
        asset: ticket.asset,
        comments: ticket.comments.map((c) => ({
          id: c.id,
          body: c.body,
          isInternal: c.isInternal,
          createdAt: c.createdAt.toISOString(),
          author: c.author,
        })),
        attachments: ticket.attachments.map((a) => ({
          id: a.id,
          originalName: a.originalName,
          storedName: a.storedName,
          mimeType: a.mimeType,
          sizeBytes: a.sizeBytes,
          createdAt: a.createdAt.toISOString(),
          uploadedBy: a.uploadedBy,
        })),
        activities: ticket.activities.map((act) => ({
          id: act.id,
          actionType: act.actionType,
          oldValue: act.oldValue,
          newValue: act.newValue,
          createdAt: act.createdAt.toISOString(),
          actor: act.actor,
        })),
      }}
    />
  );
}
