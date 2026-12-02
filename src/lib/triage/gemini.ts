import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { IT_CATEGORIES, TICKET_PRIORITIES, type ItCategory, type TicketPriority } from "@/types/domain";
import { runOfflineTriage, type TriageResult } from "@/lib/triage/engine";

const geminiTriageSchema = z.object({
  detectedCategory: z.enum(IT_CATEGORIES),
  suggestedPriority: z.enum(TICKET_PRIORITIES),
  confidence: z.number().min(0).max(100),
  summary: z.string().min(5),
  matchedPlaybookSlug: z.string().nullable().optional(),
  matchedArticleSlugs: z.array(z.string()).max(3).optional().default([]),
  ticketTitle: z.string().min(4).max(120),
});

export async function runSmartTriage(
  query: string,
  locale: "ro" | "en"
): Promise<TriageResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return runOfflineTriage(query, locale);
  }

  try {
    const [playbooks, articles] = await Promise.all([
      prisma.playbook.findMany({
        select: {
          slug: true,
          category: true,
          titleRo: true,
          titleEn: true,
          summaryRo: true,
          summaryEn: true,
        },
      }),
      prisma.knowledgeArticle.findMany({
        where: { isPublished: true },
        select: {
          slug: true,
          category: true,
          titleRo: true,
          titleEn: true,
          summaryRo: true,
          summaryEn: true,
        },
      }),
    ]);

    const catalog = {
      playbooks: playbooks.map((p) => ({
        slug: p.slug,
        category: p.category,
        title: locale === "ro" ? p.titleRo : p.titleEn,
      })),
      articles: articles.map((a) => ({
        slug: a.slug,
        category: a.category,
        title: locale === "ro" ? a.titleRo : a.titleEn,
      })),
    };

    const prompt = `You are the internal IT Support Triage Assistant for Marelvi Impex SRL (Romania).
Respond strictly with JSON matching:
{
  "detectedCategory": one of ${JSON.stringify(IT_CATEGORIES)},
  "suggestedPriority": one of ${JSON.stringify(TICKET_PRIORITIES)},
  "confidence": number 0-100,
  "summary": short helpful triage recommendation in ${locale === "ro" ? "Romanian" : "English"},
  "matchedPlaybookSlug": best matching slug from catalog.playbooks or null,
  "matchedArticleSlugs": up to 3 matching slugs from catalog.articles,
  "ticketTitle": concise ticket subject in ${locale === "ro" ? "Romanian" : "English"}
}

Catalog: ${JSON.stringify(catalog)}
User issue: ${query}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
          },
        }),
      }
    );

    clearTimeout(timeout);
    if (!res.ok) {
      return runOfflineTriage(query, locale);
    }

    const body = await res.json();
    const rawText = body?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== "string") {
      return runOfflineTriage(query, locale);
    }

    const parsed = geminiTriageSchema.safeParse(JSON.parse(rawText));
    if (!parsed.success) {
      return runOfflineTriage(query, locale);
    }

    const g = parsed.data;
    const matchedPlaybook =
      playbooks.find((p) => p.slug === g.matchedPlaybookSlug) ??
      playbooks.find((p) => p.category === g.detectedCategory) ??
      null;

    const matchedArticles = articles.filter((a) =>
      g.matchedArticleSlugs.includes(a.slug)
    );

    return {
      engine: "gemini",
      detectedCategory: g.detectedCategory as ItCategory,
      suggestedPriority: g.suggestedPriority as TicketPriority,
      confidence: Math.round(g.confidence),
      summary: g.summary,
      matchedPlaybook,
      matchedArticles,
      ticketDraft: {
        title: g.ticketTitle,
        description: query.trim(),
        category: g.detectedCategory as ItCategory,
        priority: g.suggestedPriority as TicketPriority,
      },
    };
  } catch {
    return runOfflineTriage(query, locale);
  }
}
