import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth/guards";

export const runtime = "nodejs";

const deflectSchema = z.object({
  stepsTaken: z.number().int().min(1).max(50).optional().default(1),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  const body = await request.json().catch(() => ({}));
  const parsed = deflectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const playbook = await prisma.playbook.findUnique({ where: { slug } });
  if (!playbook) {
    return NextResponse.json({ error: "Playbook not found." }, { status: 404 });
  }

  const [updatedPlaybook, deflectionEvent] = await prisma.$transaction([
    prisma.playbook.update({
      where: { id: playbook.id },
      data: { deflectionCount: { increment: 1 } },
      select: { id: true, slug: true, deflectionCount: true },
    }),
    prisma.deflectionEvent.create({
      data: {
        playbookId: playbook.id,
        userId: auth.user.sub,
        category: playbook.category,
        stepsTaken: parsed.data.stepsTaken,
      },
    }),
  ]);

  return NextResponse.json({
    data: {
      playbook: updatedPlaybook,
      deflectionEventId: deflectionEvent.id,
    },
  });
}
