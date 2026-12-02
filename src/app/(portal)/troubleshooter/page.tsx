import React from "react";
import { prisma } from "@/lib/prisma";
import { PlaybookGrid } from "@/components/troubleshooter/PlaybookGrid";

export default async function TroubleshooterPage() {
  const playbooks = await prisma.playbook.findMany({
    orderBy: { category: "asc" },
  });

  const items = playbooks.map((pb) => {
    let stepsCount = 0;
    try {
      const parsed = JSON.parse(pb.stepsJson);
      if (Array.isArray(parsed)) stepsCount = parsed.length;
    } catch {
      stepsCount = 0;
    }
    return {
      id: pb.id,
      category: pb.category,
      slug: pb.slug,
      titleRo: pb.titleRo,
      titleEn: pb.titleEn,
      summaryRo: pb.summaryRo,
      summaryEn: pb.summaryEn,
      deflectionCount: pb.deflectionCount,
      stepsCount,
    };
  });

  return <PlaybookGrid playbooks={items} />;
}
