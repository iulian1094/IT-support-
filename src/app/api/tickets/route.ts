import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isTechOrAdmin, requireApiAuth } from "@/lib/auth/guards";
import { createTicketSchema } from "@/lib/tickets/validation";
import {
  generateTicketNumber,
  resolveAutoAssigneeId,
} from "@/lib/tickets/routing";
import { calculateSlaDueAt } from "@/lib/tickets/sla";
import { saveUploadedFile } from "@/lib/uploads/storage";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const category = searchParams.get("category");
  const location = searchParams.get("location");
  const assigneeId = searchParams.get("assigneeId");
  const q = searchParams.get("q")?.trim();

  const where: Prisma.TicketWhereInput = {};

  if (!isTechOrAdmin(auth.user.role)) {
    where.requesterId = auth.user.sub;
  } else if (assigneeId) {
    where.assigneeId = assigneeId === "UNASSIGNED" ? null : assigneeId;
  }

  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (category) where.category = category;
  if (location) where.location = location;

  if (q) {
    where.OR = [
      { ticketNumber: { contains: q } },
      { title: { contains: q } },
      { description: { contains: q } },
    ];
  }

  const tickets = await prisma.ticket.findMany({
    where,
    orderBy: [{ createdAt: "desc" }],
    include: {
      requester: { select: { id: true, name: true, email: true, department: true } },
      assignee: { select: { id: true, name: true, email: true, specialty: true } },
      asset: { select: { id: true, assetTag: true, name: true } },
      _count: { select: { comments: true, attachments: true } },
    },
  });

  return NextResponse.json({ data: tickets });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const contentType = request.headers.get("content-type") || "";
    let rawFields: Record<string, unknown> = {};
    const uploadedFiles: File[] = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      rawFields = {
        title: formData.get("title"),
        description: formData.get("description"),
        category: formData.get("category"),
        priority: formData.get("priority") || "MEDIUM",
        location: formData.get("location"),
        assetId: formData.get("assetId") || null,
        troubleshootingLogJson: formData.get("troubleshootingLogJson") || null,
      };
      const files = formData.getAll("files");
      for (const f of files) {
        if (f instanceof File && f.size > 0) {
          uploadedFiles.push(f);
        }
      }
    } else {
      rawFields = await request.json();
    }

    const parsed = createTicketSchema.safeParse(rawFields);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Validate asset existence if provided
    if (data.assetId) {
      const assetExists = await prisma.asset.findUnique({
        where: { id: data.assetId },
        select: { id: true },
      });
      if (!assetExists) {
        return NextResponse.json(
          { error: "Selected asset does not exist." },
          { status: 400 }
        );
      }
    }

    // Save uploaded files BEFORE creating DB records so invalid uploads abort cleanly
    const savedAttachments: Array<{
      originalName: string;
      storedName: string;
      mimeType: string;
      sizeBytes: number;
    }> = [];

    for (const file of uploadedFiles) {
      const saved = await saveUploadedFile(file);
      savedAttachments.push(saved);
    }

    const [ticketNumber, routing] = await Promise.all([
      generateTicketNumber(),
      resolveAutoAssigneeId(data.category),
    ]);

    const slaDueAt = calculateSlaDueAt(data.priority);

    const assigneeRecord = routing.assigneeId
      ? await prisma.user.findUnique({
          where: { id: routing.assigneeId },
          select: { name: true },
        })
      : null;

    const ticket = await prisma.ticket.create({
      data: {
        ticketNumber,
        title: data.title,
        description: data.description,
        category: data.category,
        priority: data.priority,
        status: "NEW",
        location: data.location,
        requesterId: auth.user.sub,
        assigneeId: routing.assigneeId,
        assetId: data.assetId,
        slaDueAt,
        troubleshootingLogJson: data.troubleshootingLogJson ?? null,
        attachments: savedAttachments.length
          ? {
              create: savedAttachments.map((att) => ({
                originalName: att.originalName,
                storedName: att.storedName,
                mimeType: att.mimeType,
                sizeBytes: att.sizeBytes,
                uploadedById: auth.user.sub,
              })),
            }
          : undefined,
        activities: {
          create: [
            {
              actorId: auth.user.sub,
              actionType: "CREATED",
              oldValue: null,
              newValue: ticketNumber,
            },
            ...(routing.assigneeId
              ? [
                  {
                    actorId: auth.user.sub,
                    actionType: "ASSIGNED",
                    oldValue: null,
                    newValue: `${assigneeRecord?.name ?? "IT"} (${routing.teamName})`,
                  },
                ]
              : []),
            ...(data.troubleshootingLogJson
              ? [
                  {
                    actorId: auth.user.sub,
                    actionType: "ESCALATED",
                    oldValue: null,
                    newValue: data.category,
                  },
                ]
              : []),
          ],
        },
      },
      include: {
        requester: { select: { id: true, name: true, email: true } },
        assignee: { select: { id: true, name: true, email: true } },
        asset: { select: { id: true, assetTag: true, name: true } },
        attachments: true,
      },
    });

    return NextResponse.json({ data: ticket }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create ticket.";
    const isClientError =
      message.includes("Unsupported file type") ||
      message.includes("File size") ||
      message.includes("File exceeds") ||
      message.includes("MIME type");
    return NextResponse.json(
      { error: message },
      { status: isClientError ? 400 : 500 }
    );
  }
}
