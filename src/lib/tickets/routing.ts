import { prisma } from "@/lib/prisma";
import type { ItCategory } from "@/types/domain";

const FIELD_SUPPORT_CATEGORIES: ReadonlySet<ItCategory> = new Set([
  "DATECS_PRINTERS",
  "OFFICE_PRINTERS",
  "LAPTOPS",
  "PCS",
]);

const INFRASTRUCTURE_CATEGORIES: ReadonlySet<ItCategory> = new Set([
  "FIREWALLS",
  "SERVERS",
  "DATA_STORAGE",
  "NETWORKS",
  "ROUTERS",
  "VIDEO_CAMERAS",
]);

export function getTargetSpecialtyForCategory(
  category: ItCategory
): "FIELD_SUPPORT" | "INFRASTRUCTURE" {
  if (FIELD_SUPPORT_CATEGORIES.has(category)) {
    return "FIELD_SUPPORT";
  }
  if (INFRASTRUCTURE_CATEGORIES.has(category)) {
    return "INFRASTRUCTURE";
  }
  return "FIELD_SUPPORT";
}

export async function resolveAutoAssigneeId(
  category: ItCategory
): Promise<{ assigneeId: string | null; teamName: string }> {
  const specialty = getTargetSpecialtyForCategory(category);
  const teamName =
    specialty === "FIELD_SUPPORT" ? "Field Support" : "Infrastructure";

  // Find technician/admin matching the target specialty
  const specialist = await prisma.user.findFirst({
    where: {
      role: { in: ["TECHNICIAN", "ADMIN"] },
      specialty,
    },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });

  if (specialist) {
    return { assigneeId: specialist.id, teamName };
  }

  // Fallback to any technician or admin
  const fallback = await prisma.user.findFirst({
    where: { role: { in: ["TECHNICIAN", "ADMIN"] } },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });

  return { assigneeId: fallback?.id ?? null, teamName };
}

export async function generateTicketNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `MRV-${year}-`;
  const lastTicket = await prisma.ticket.findFirst({
    where: { ticketNumber: { startsWith: prefix } },
    orderBy: { ticketNumber: "desc" },
    select: { ticketNumber: true },
  });

  let nextSeq = 1;
  if (lastTicket) {
    const parsed = parseInt(lastTicket.ticketNumber.replace(prefix, ""), 10);
    if (!Number.isNaN(parsed)) {
      nextSeq = parsed + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, "0")}`;
}
