import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isTechOrAdmin } from "@/lib/auth/guards";
import {
  KbEditorClient,
  type KbEditorInitial,
} from "@/components/kb/KbEditorClient";
import type { ItCategory } from "@/types/domain";

export default async function NewKbArticlePage({
  searchParams,
}: {
  searchParams: Promise<{ fromTicketId?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isTechOrAdmin(user.role)) redirect("/kb");

  const { fromTicketId } = await searchParams;
  let fromTicketNumber: string | undefined;

  let initial: KbEditorInitial = {
    category: "LAPTOPS",
    titleRo: "",
    titleEn: "",
    summaryRo: "",
    summaryEn: "",
    contentRo: "## Simptome\n\n## Pași de rezolvare\n1. \n",
    contentEn: "## Symptoms\n\n## Resolution Steps\n1. \n",
    tags: [],
    isPublished: true,
  };

  if (fromTicketId) {
    const ticket = await prisma.ticket.findUnique({
      where: { id: fromTicketId },
      include: {
        comments: {
          where: { isInternal: false },
          orderBy: { createdAt: "asc" },
          include: { author: { select: { name: true } } },
        },
        asset: { select: { assetTag: true, name: true } },
      },
    });

    if (ticket) {
      fromTicketNumber = ticket.ticketNumber;
      const resolutionLines = ticket.comments
        .map((c) => `- **${c.author.name}:** ${c.body}`)
        .join("\n");

      const assetNoteRo = ticket.asset
        ? `\n\n**Echipament referință:** \`${ticket.asset.assetTag}\` — ${ticket.asset.name}`
        : "";
      const assetNoteEn = ticket.asset
        ? `\n\n**Reference Asset:** \`${ticket.asset.assetTag}\` — ${ticket.asset.name}`
        : "";

      initial = {
        category: ticket.category as ItCategory,
        titleRo: `Rezolvare: ${ticket.title}`,
        titleEn: `Resolution: ${ticket.title}`,
        summaryRo: ticket.description.slice(0, 240),
        summaryEn: ticket.description.slice(0, 240),
        contentRo: `## Descriere problemă\n${ticket.description}${assetNoteRo}\n\n## Rezolvare confirmată (${ticket.ticketNumber})\n${resolutionLines || "- Verificați pașii de rezolvare aplicați de echipa IT."}`,
        contentEn: `## Problem Description\n${ticket.description}${assetNoteEn}\n\n## Verified Resolution (${ticket.ticketNumber})\n${resolutionLines || "- Document the final resolution steps applied by IT."}`,
        tags: [ticket.category.toLowerCase(), ticket.location.toLowerCase()],
        isPublished: false,
      };
    }
  }

  return (
    <KbEditorClient
      mode="CREATE"
      initial={initial}
      fromTicketNumber={fromTicketNumber}
    />
  );
}
