import { z } from "zod";
import {
  ASSET_STATUSES,
  IT_CATEGORIES,
  MARELVI_LOCATIONS,
} from "@/types/domain";

export const createAssetSchema = z.object({
  assetTag: z
    .string()
    .trim()
    .min(3, "Asset tag is required")
    .max(40)
    .regex(/^[A-Za-z0-9_-]+$/, "Asset tag may only contain letters, numbers, - and _"),
  name: z.string().trim().min(2).max(120),
  category: z.enum(IT_CATEGORIES),
  serialNumber: z.string().trim().min(3).max(80),
  ipAddress: z
    .string()
    .trim()
    .max(45)
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v ?? null)),
  macAddress: z
    .string()
    .trim()
    .max(32)
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v ?? null)),
  location: z.enum(MARELVI_LOCATIONS),
  assignedUserId: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v ?? null)),
  warrantyExpiry: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v ?? null)),
  status: z.enum(ASSET_STATUSES).default("ACTIVE"),
  notes: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v ?? null)),
});

export const updateAssetSchema = createAssetSchema.partial();
