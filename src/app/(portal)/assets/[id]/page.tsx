import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AssetDetailClient } from "@/components/assets/AssetDetailClient";

export default async function AssetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const asset = await prisma.asset.findUnique({
    where: { id },
    include: {
      assignedUser: {
        select: { id: true, name: true, email: true, department: true },
      },
      tickets: {
        orderBy: { createdAt: "desc" },
        include: {
          requester: { select: { name: true } },
          assignee: { select: { name: true } },
        },
      },
    },
  });

  if (!asset) notFound();

  return (
    <AssetDetailClient
      asset={{
        id: asset.id,
        assetTag: asset.assetTag,
        name: asset.name,
        category: asset.category,
        serialNumber: asset.serialNumber,
        ipAddress: asset.ipAddress,
        macAddress: asset.macAddress,
        location: asset.location,
        warrantyExpiry: asset.warrantyExpiry
          ? asset.warrantyExpiry.toISOString()
          : null,
        status: asset.status,
        notes: asset.notes,
        assignedUser: asset.assignedUser,
        tickets: asset.tickets.map((t) => ({
          id: t.id,
          ticketNumber: t.ticketNumber,
          title: t.title,
          priority: t.priority,
          status: t.status,
          slaDueAt: t.slaDueAt.toISOString(),
          createdAt: t.createdAt.toISOString(),
          requester: t.requester,
          assignee: t.assignee,
        })),
      }}
    />
  );
}
