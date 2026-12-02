import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { TicketForm } from "@/components/tickets/TicketForm";

export default async function NewTicketPage() {
  const assets = await prisma.asset.findMany({
    where: { status: { not: "RETIRED" } },
    orderBy: { assetTag: "asc" },
    select: {
      id: true,
      assetTag: true,
      name: true,
      category: true,
      location: true,
    },
  });

  return (
    <Suspense fallback={null}>
      <TicketForm assets={assets} />
    </Suspense>
  );
}
