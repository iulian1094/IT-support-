import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth/guards";
import { buildCsv } from "@/lib/export/csv";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const location = searchParams.get("location");
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.trim();

  const where: Prisma.AssetWhereInput = {};
  if (category && category !== "ALL") where.category = category;
  if (location && location !== "ALL") where.location = location;
  if (status && status !== "ALL") where.status = status;
  if (q) {
    where.OR = [
      { assetTag: { contains: q } },
      { name: { contains: q } },
      { serialNumber: { contains: q } },
      { ipAddress: { contains: q } },
    ];
  }

  const assets = await prisma.asset.findMany({
    where,
    orderBy: { assetTag: "asc" },
    include: {
      assignedUser: { select: { name: true, email: true } },
      _count: { select: { tickets: true } },
    },
  });

  const headers = [
    "Asset Tag",
    "Name",
    "Category",
    "Serial Number",
    "IP Address",
    "MAC Address",
    "Location",
    "Status",
    "Assigned User",
    "Warranty Expiry",
    "Linked Tickets",
    "Notes",
  ];

  const rows = assets.map((a) => [
    a.assetTag,
    a.name,
    a.category,
    a.serialNumber,
    a.ipAddress ?? "",
    a.macAddress ?? "",
    a.location,
    a.status,
    a.assignedUser?.name ?? "Unassigned",
    a.warrantyExpiry ? a.warrantyExpiry.toISOString().slice(0, 10) : "",
    a._count.tickets,
    a.notes ?? "",
  ]);

  const csv = buildCsv(headers, rows);
  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="marelvi-assets-${dateStamp}.csv"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
