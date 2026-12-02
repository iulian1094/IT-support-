import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isTechOrAdmin, requireApiAuth } from "@/lib/auth/guards";
import { updateTicketSchema } from "@/lib/tickets/validation";
import { calculateSlaDueAt } from "@/lib/tickets/sla";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const staff = isTechOrAdmin(auth.user.role);

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      requester: {
        select: { id: true, name: true, email: true, department: true, role: true },
      },
      assignee: {
        select: { id: true, name: true, email: true, department: true, specialty: true },
      },
      asset: {
        select: {
          id: true,
          assetTag: true,
          name: true,
          category: true,
          serialNumber: true,
          ipAddress: true,
          location: true,
          status: true,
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
  });

  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  if (!staff && ticket.requesterId !== auth.user.sub) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  return NextResponse.json({ data: ticket });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  if (!isTechOrAdmin(auth.user.role)) {
    return NextResponse.json(
      { error: "Only IT Technicians and Admins can update ticket properties." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateTicketSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const existing = await prisma.ticket.findUnique({
    where: { id },
    include: {
      assignee: { select: { id: true, name: true } },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const updates = parsed.data;
  const activitiesToCreate: Array<{
    actorId: string;
    actionType: string;
    oldValue: string | null;
    newValue: string | null;
  }> = [];

  const updateData: Record<string, unknown> = {};

  if (updates.status !== undefined && updates.status !== existing.status) {
    updateData.status = updates.status;
    if (updates.status === "RESOLVED" || updates.status === "CLOSED") {
      if (!existing.resolvedAt) {
        updateData.resolvedAt = new Date();
      }
    } else {
      updateData.resolvedAt = null;
    }
    activitiesToCreate.push({
      actorId: auth.user.sub,
      actionType: "STATUS_CHANGED",
      oldValue: existing.status,
      newValue: updates.status,
    });
  }

  if (updates.priority !== undefined && updates.priority !== existing.priority) {
    updateData.priority = updates.priority;
    updateData.slaDueAt = calculateSlaDueAt(updates.priority, existing.createdAt);
    activitiesToCreate.push({
      actorId: auth.user.sub,
      actionType: "PRIORITY_CHANGED",
      oldValue: existing.priority,
      newValue: updates.priority,
    });
  }

  if (updates.assigneeId !== undefined && updates.assigneeId !== existing.assigneeId) {
    let newAssigneeName = "Unassigned";
    if (updates.assigneeId) {
      const targetUser = await prisma.user.findUnique({
        where: { id: updates.assigneeId },
        select: { id: true, name: true },
      });
      if (!targetUser) {
        return NextResponse.json(
          { error: "Target assignee not found." },
          { status: 400 }
        );
      }
      newAssigneeName = targetUser.name;
    }
    updateData.assigneeId = updates.assigneeId;
    activitiesToCreate.push({
      actorId: auth.user.sub,
      actionType: "ASSIGNED",
      oldValue: existing.assignee?.name ?? "Unassigned",
      newValue: newAssigneeName,
    });
  }

  if (updates.assetId !== undefined && updates.assetId !== existing.assetId) {
    updateData.assetId = updates.assetId;
  }

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ data: existing });
  }

  const updated = await prisma.ticket.update({
    where: { id },
    data: {
      ...updateData,
      activities: activitiesToCreate.length
        ? { create: activitiesToCreate }
        : undefined,
    },
    include: {
      requester: { select: { id: true, name: true, email: true } },
      assignee: { select: { id: true, name: true, email: true } },
      asset: { select: { id: true, assetTag: true, name: true } },
      activities: {
        orderBy: { createdAt: "asc" },
        include: { actor: { select: { id: true, name: true, role: true } } },
      },
    },
  });

  return NextResponse.json({ data: updated });
}
