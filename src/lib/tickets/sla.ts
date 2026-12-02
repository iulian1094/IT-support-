import type { TicketPriority } from "@/types/domain";

const SLA_HOURS_BY_PRIORITY: Record<TicketPriority, number> = {
  CRITICAL: 2,
  HIGH: 4,
  MEDIUM: 24,
  LOW: 72,
};

export function calculateSlaDueAt(
  priority: TicketPriority,
  fromDate: Date = new Date()
): Date {
  const hours = SLA_HOURS_BY_PRIORITY[priority] ?? 24;
  return new Date(fromDate.getTime() + hours * 60 * 60 * 1000);
}

export function getSlaStatus(
  slaDueAt: Date | string,
  ticketStatus: string,
  now: Date = new Date()
): {
  state: "MET" | "ON_TRACK" | "WARNING" | "BREACHED";
  remainingMs: number;
} {
  const due = typeof slaDueAt === "string" ? new Date(slaDueAt) : slaDueAt;
  if (ticketStatus === "RESOLVED" || ticketStatus === "CLOSED") {
    return { state: "MET", remainingMs: 0 };
  }
  const remainingMs = due.getTime() - now.getTime();
  if (remainingMs <= 0) {
    return { state: "BREACHED", remainingMs };
  }
  if (remainingMs <= 2 * 60 * 60 * 1000) {
    return { state: "WARNING", remainingMs };
  }
  return { state: "ON_TRACK", remainingMs };
}

export function formatSlaDuration(ms: number, locale: "ro" | "en"): string {
  const absMs = Math.abs(ms);
  const totalMinutes = Math.floor(absMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;

  if (days > 0) {
    return locale === "ro" ? `${days}z ${remHours}h` : `${days}d ${remHours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${Math.max(1, minutes)}m`;
}
