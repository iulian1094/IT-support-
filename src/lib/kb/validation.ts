import { z } from "zod";
import { IT_CATEGORIES } from "@/types/domain";

export const createKbArticleSchema = z.object({
  slug: z
    .string()
    .trim()
    .max(100)
    .regex(/^[a-z0-9-]*$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .optional(),
  category: z.enum(IT_CATEGORIES),
  titleRo: z.string().trim().min(4, "Titlul RO trebuie să aibă cel puțin 4 caractere").max(180),
  titleEn: z.string().trim().min(4, "EN title must be at least 4 characters").max(180),
  summaryRo: z.string().trim().min(10).max(500),
  summaryEn: z.string().trim().min(10).max(500),
  contentRo: z.string().trim().min(20).max(25000),
  contentEn: z.string().trim().min(20).max(25000),
  tags: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
  isPublished: z.boolean().default(true),
});

export const updateKbArticleSchema = createKbArticleSchema.partial();

export function slugifyTitle(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

export function parseTagsJson(tagsJson: string | null | undefined): string[] {
  if (!tagsJson) return [];
  try {
    const parsed = JSON.parse(tagsJson);
    return Array.isArray(parsed)
      ? parsed.filter((t): t is string => typeof t === "string")
      : [];
  } catch {
    return [];
  }
}
