import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isTechOrAdmin, requireApiAuth } from "@/lib/auth/guards";
import { buildCsv } from "@/lib/export/csv";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const category = searchParams.get("category");
  const location = searchParams.get("location");
  const q = searchParams.get("q")?.trim();

  const where: Prisma.TicketWhereInput = {};
  if (!isTechOrAdmin(auth.user.role)) {
    where.requesterId = auth.user.sub;
  }
  if (status && status !== "ALL") where.status = status;
  if (priority && priority !== "ALL") where.priority = priority;
  if (category && category !== "ALL") where.category = category;
  if (location && location !== "ALL") where.location = location;
  if (q) {
    where.OR = [
      { ticketNumber: { contains: q } },
      { title: { contains: q } },
      { description: { contains: q } },
    ];
  }

  const tickets = await prisma.ticket.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      requester: { select: { name: true, email: true } },
      assignee: { select: { name: true } },
      asset: { select: { assetTag: true, name: true } },
    },
  });

  const headers = [
    "Ticket Number",
    "Title",
    "Category",
    "Priority",
    "Status",
    "Location",
    "Requester",
    "Requester Email",
    "Assignee",
    "Asset Tag",
    "SLA Due At",
    "Created At",
    "Resolved At",
  ];

  const rows = tickets.map((t) => [
    t.ticketNumber,
    t.title,
    t.category,
    t.priority,
    t.status,
    t.location,
    t.requester.name,
    t.requester.email,
    t.assignee?.name ?? "Unassigned",
    t.asset?.assetTag ?? "",
    t.slaDueAt.toISOString(),
    t.createdAt.toISOString(),
    t.resolvedAt ? t.resolvedAt.toISOString() : "",
  ]);

  const csv = buildCsv(headers, rows);
  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="marelvi-tickets-${dateStamp}.csv"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
