import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth/guards";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  const playbook = await prisma.playbook.findUnique({
    where: { slug },
  });

  if (!playbook) {
    return NextResponse.json({ error: "Playbook not found." }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      id: playbook.id,
      category: playbook.category,
      slug: playbook.slug,
      titleRo: playbook.titleRo,
      titleEn: playbook.titleEn,
      summaryRo: playbook.summaryRo,
      summaryEn: playbook.summaryEn,
      deflectionCount: playbook.deflectionCount,
      steps: JSON.parse(playbook.stepsJson),
    },
  });
}
