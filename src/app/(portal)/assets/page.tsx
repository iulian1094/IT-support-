import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/guards";
import { AssetRegistryClient } from "@/components/assets/AssetRegistryClient";

export default async function AssetsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [assets, users] = await Promise.all([
    prisma.asset.findMany({
      orderBy: { assetTag: "asc" },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
        _count: { select: { tickets: true } },
      },
    }),
    prisma.user.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, department: true },
    }),
  ]);

  return (
    <AssetRegistryClient
      role={user.role}
      users={users}
      initialAssets={assets.map((a) => ({
        id: a.id,
        assetTag: a.assetTag,
        name: a.name,
        category: a.category,
        serialNumber: a.serialNumber,
        ipAddress: a.ipAddress,
        macAddress: a.macAddress,
        location: a.location,
        assignedUserId: a.assignedUserId,
        assignedUser: a.assignedUser,
        warrantyExpiry: a.warrantyExpiry
          ? a.warrantyExpiry.toISOString()
          : null,
        status: a.status,
        notes: a.notes,
        ticketsCount: a._count.tickets,
      }))}
    />
  );
}
