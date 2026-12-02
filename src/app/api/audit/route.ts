import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/auth/guards";
import { TICKET_ACTIVITY_TYPES } from "@/types/domain";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiRole(["ADMIN"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const actorId = searchParams.get("actorId");
  const actionType = searchParams.get("actionType");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const where: Prisma.TicketActivityWhereInput = {};
  if (actorId && actorId !== "ALL") {
    where.actorId = actorId;
  }
  if (
    actionType &&
    actionType !== "ALL" &&
    (TICKET_ACTIVITY_TYPES as readonly string[]).includes(actionType)
  ) {
    where.actionType = actionType;
  }

  if (from || to) {
    where.createdAt = {};
    if (from) {
      const fromDate = new Date(from);
      if (!Number.isNaN(fromDate.getTime())) where.createdAt.gte = fromDate;
    }
    if (to) {
      const toDate = new Date(to);
      if (!Number.isNaN(toDate.getTime())) {
        toDate.setHours(23, 59, 59, 999);
        where.createdAt.lte = toDate;
      }
    }
  }

  const activities = await prisma.ticketActivity.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 250,
    include: {
      actor: { select: { id: true, name: true, email: true, role: true } },
      ticket: {
        select: { id: true, ticketNumber: true, title: true, category: true },
      },
    },
  });

  return NextResponse.json({ data: activities });
}
