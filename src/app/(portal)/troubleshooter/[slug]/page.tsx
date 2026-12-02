import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { GuidedWizard } from "@/components/troubleshooter/GuidedWizard";
import type { PlaybookStep } from "@/types/playbook";

export default async function PlaybookWizardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const playbook = await prisma.playbook.findUnique({ where: { slug } });
  if (!playbook) notFound();

  const steps: PlaybookStep[] = JSON.parse(playbook.stepsJson);

  return (
    <GuidedWizard
      playbook={{
        id: playbook.id,
        category: playbook.category,
        slug: playbook.slug,
        titleRo: playbook.titleRo,
        titleEn: playbook.titleEn,
        summaryRo: playbook.summaryRo,
        summaryEn: playbook.summaryEn,
        deflectionCount: playbook.deflectionCount,
        steps,
      }}
    />
  );
}
