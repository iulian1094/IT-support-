import { z } from "zod";
import {
  IT_CATEGORIES,
  MARELVI_LOCATIONS,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from "@/types/domain";

export const createTicketSchema = z.object({
  title: z.string().trim().min(4, "Title must be at least 4 characters").max(160),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000),
  category: z.enum(IT_CATEGORIES),
  priority: z.enum(TICKET_PRIORITIES).default("MEDIUM"),
  location: z.enum(MARELVI_LOCATIONS),
  assetId: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v ?? null)),
  troubleshootingLogJson: z.string().max(20000).optional().nullable(),
});

export const updateTicketSchema = z.object({
  status: z.enum(TICKET_STATUSES).optional(),
  priority: z.enum(TICKET_PRIORITIES).optional(),
  assigneeId: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((v) => (v === "" ? null : v)),
  assetId: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((v) => (v === "" ? null : v)),
});

export const createCommentSchema = z.object({
  body: z.string().trim().min(1, "Comment cannot be empty").max(4000),
  isInternal: z.boolean().optional().default(false),
});
