import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth, requireApiRole } from "@/lib/auth/guards";
import { updateAssetSchema } from "@/lib/assets/validation";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const asset = await prisma.asset.findUnique({
    where: { id },
    include: {
      assignedUser: {
        select: { id: true, name: true, email: true, department: true },
      },
      tickets: {
        orderBy: { createdAt: "desc" },
        include: {
          requester: { select: { id: true, name: true } },
          assignee: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!asset) {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }

  return NextResponse.json({ data: asset });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRole(["TECHNICIAN", "ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateAssetSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const d = parsed.data;
  try {
    const updated = await prisma.asset.update({
      where: { id },
      data: {
        ...(d.assetTag !== undefined ? { assetTag: d.assetTag.toUpperCase() } : {}),
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.serialNumber !== undefined ? { serialNumber: d.serialNumber } : {}),
        ...(d.ipAddress !== undefined ? { ipAddress: d.ipAddress } : {}),
        ...(d.macAddress !== undefined ? { macAddress: d.macAddress } : {}),
        ...(d.location !== undefined ? { location: d.location } : {}),
        ...(d.assignedUserId !== undefined ? { assignedUserId: d.assignedUserId } : {}),
        ...(d.warrantyExpiry !== undefined
          ? { warrantyExpiry: d.warrantyExpiry ? new Date(d.warrantyExpiry) : null }
          : {}),
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.notes !== undefined ? { notes: d.notes } : {}),
      },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
      },
    });
    return NextResponse.json({ data: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not update asset.";
    if (msg.includes("Record to update not found")) {
      return NextResponse.json({ error: "Asset not found." }, { status: 404 });
    }
    if (msg.includes("Unique constraint")) {
      return NextResponse.json(
        { error: "Asset tag or serial number already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRole(["TECHNICIAN", "ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  try {
    await prisma.asset.delete({ where: { id } });
    return NextResponse.json({ data: { deleted: true } });
  } catch {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }
}
