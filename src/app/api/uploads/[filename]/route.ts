import fs from "fs/promises";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isTechOrAdmin, requireApiAuth } from "@/lib/auth/guards";
import { resolveSafeUploadPath } from "@/lib/uploads/storage";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { filename } = await context.params;

  // Strict regex & path-traversal containment check
  const safePath = resolveSafeUploadPath(filename);
  if (!safePath) {
    return NextResponse.json(
      { error: "Invalid filename." },
      { status: 400 }
    );
  }

  // Verify the file belongs to a ticket the user is authorized to access
  const attachment = await prisma.ticketAttachment.findUnique({
    where: { storedName: filename },
    include: {
      ticket: { select: { requesterId: true, assigneeId: true } },
    },
  });

  if (!attachment) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const canAccess =
    isTechOrAdmin(auth.user.role) ||
    attachment.ticket.requesterId === auth.user.sub ||
    attachment.ticket.assigneeId === auth.user.sub;

  if (!canAccess) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const fileBuffer = await fs.readFile(safePath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": attachment.mimeType,
        "Content-Length": String(fileBuffer.length),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=3600",
        "Content-Disposition": `inline; filename="${attachment.originalName}"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Stored file missing on disk." },
      { status: 404 }
    );
  }
}
