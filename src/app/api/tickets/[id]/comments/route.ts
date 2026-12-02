import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isTechOrAdmin, requireApiAuth } from "@/lib/auth/guards";
import { createCommentSchema } from "@/lib/tickets/validation";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const staff = isTechOrAdmin(auth.user.role);

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    select: { id: true, requesterId: true },
  });

  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  if (!staff && ticket.requesterId !== auth.user.sub) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createCommentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid comment.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Only Technicians and Admins can post internal notes
  const isInternal = staff ? parsed.data.isInternal : false;

  const [comment] = await prisma.$transaction([
    prisma.ticketComment.create({
      data: {
        ticketId: ticket.id,
        authorId: auth.user.sub,
        body: parsed.data.body,
        isInternal,
      },
      include: {
        author: { select: { id: true, name: true, role: true } },
      },
    }),
    prisma.ticketActivity.create({
      data: {
        ticketId: ticket.id,
        actorId: auth.user.sub,
        actionType: "COMMENT_ADDED",
        oldValue: null,
        newValue: isInternal ? "Internal IT note" : "Public reply",
      },
    }),
  ]);

  return NextResponse.json({ data: comment }, { status: 201 });
}
