import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isTechOrAdmin, requireApiAuth } from "@/lib/auth/guards";
import { saveUploadedFile } from "@/lib/uploads/storage";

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

  try {
    const formData = await request.formData();
    const files = formData
      .getAll("files")
      .filter((f): f is File => f instanceof File && f.size > 0);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No valid files provided." },
        { status: 400 }
      );
    }

    const createdAttachments = [];
    for (const file of files) {
      const saved = await saveUploadedFile(file);
      const record = await prisma.ticketAttachment.create({
        data: {
          ticketId: ticket.id,
          originalName: saved.originalName,
          storedName: saved.storedName,
          mimeType: saved.mimeType,
          sizeBytes: saved.sizeBytes,
          uploadedById: auth.user.sub,
        },
        include: {
          uploadedBy: { select: { id: true, name: true } },
        },
      });
      createdAttachments.push(record);
    }

    return NextResponse.json({ data: createdAttachments }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to upload attachment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
