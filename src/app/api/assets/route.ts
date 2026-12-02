import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiAuth, requireApiRole } from "@/lib/auth/guards";
import { createAssetSchema } from "@/lib/assets/validation";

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
  if (category) where.category = category;
  if (location) where.location = location;
  if (status) where.status = status;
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
      assignedUser: { select: { id: true, name: true, email: true, department: true } },
      _count: { select: { tickets: true } },
    },
  });

  return NextResponse.json({ data: assets });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["TECHNICIAN", "ADMIN"]);
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = createAssetSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const d = parsed.data;
  try {
    const asset = await prisma.asset.create({
      data: {
        assetTag: d.assetTag.toUpperCase(),
        name: d.name,
        category: d.category,
        serialNumber: d.serialNumber,
        ipAddress: d.ipAddress,
        macAddress: d.macAddress,
        location: d.location,
        assignedUserId: d.assignedUserId,
        warrantyExpiry: d.warrantyExpiry ? new Date(d.warrantyExpiry) : null,
        status: d.status,
        notes: d.notes,
      },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
      },
    });
    return NextResponse.json({ data: asset }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not create asset.";
    if (msg.includes("Unique constraint")) {
      return NextResponse.json(
        { error: "Asset tag or serial number already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
