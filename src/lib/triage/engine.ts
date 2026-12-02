import { prisma } from "@/lib/prisma";
import { parseTagsJson } from "@/lib/kb/validation";
import type { ItCategory, TicketPriority } from "@/types/domain";

export interface TriageResult {
  engine: "offline" | "gemini";
  detectedCategory: ItCategory;
  suggestedPriority: TicketPriority;
  confidence: number;
  summary: string;
  matchedPlaybook: {
    slug: string;
    category: string;
    titleRo: string;
    titleEn: string;
    summaryRo: string;
    summaryEn: string;
  } | null;
  matchedArticles: Array<{
    slug: string;
    category: string;
    titleRo: string;
    titleEn: string;
    summaryRo: string;
    summaryEn: string;
  }>;
  ticketDraft: {
    title: string;
    description: string;
    category: ItCategory;
    priority: TicketPriority;
  };
}

export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s.-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const CATEGORY_KEYWORDS: Record<ItCategory, Array<{ term: string; weight: number }>> = {
  DATECS_PRINTERS: [
    { term: "datecs", weight: 10 },
    { term: "dude", weight: 10 },
    { term: "fp700", weight: 10 },
    { term: "fp800", weight: 10 },
    { term: "dp150", weight: 10 },
    { term: "dp25", weight: 10 },
    { term: "wp50", weight: 10 },
    { term: "wp500", weight: 10 },
    { term: "fiscal", weight: 8 },
    { term: "casa de marcat", weight: 10 },
    { term: "marcat", weight: 7 },
    { term: "bon", weight: 6 },
    { term: "raport z", weight: 8 },
    { term: "com", weight: 5 },
    { term: "ftdi", weight: 6 },
    { term: "casierie", weight: 6 },
    { term: "pos", weight: 5 },
  ],
  OFFICE_PRINTERS: [
    { term: "imprimant", weight: 7 },
    { term: "printer", weight: 7 },
    { term: "spooler", weight: 10 },
    { term: "print", weight: 5 },
    { term: "tipar", weight: 7 },
    { term: "zebra", weight: 9 },
    { term: "awb", weight: 9 },
    { term: "etichet", weight: 8 },
    { term: "toner", weight: 8 },
    { term: "laserjet", weight: 8 },
    { term: "brother", weight: 7 },
    { term: "coada", weight: 6 },
    { term: "queue", weight: 6 },
    { term: "hartie", weight: 6 },
    { term: "paper jam", weight: 8 },
  ],
  LAPTOPS: [
    { term: "laptop", weight: 9 },
    { term: "thinkpad", weight: 9 },
    { term: "latitude", weight: 8 },
    { term: "dock", weight: 10 },
    { term: "docking", weight: 10 },
    { term: "andocare", weight: 10 },
    { term: "usb-c", weight: 8 },
    { term: "usbc", weight: 8 },
    { term: "thunderbolt", weight: 9 },
    { term: "wifi", weight: 6 },
    { term: "wi-fi", weight: 6 },
    { term: "wireless", weight: 6 },
    { term: "baterie", weight: 6 },
  ],
  PCS: [
    { term: "desktop", weight: 8 },
    { term: "unitate", weight: 7 },
    { term: "optiplex", weight: 9 },
    { term: "prodesk", weight: 9 },
    { term: "post", weight: 8 },
    { term: "ecran negru", weight: 10 },
    { term: "black screen", weight: 10 },
    { term: "nu porneste", weight: 9 },
    { term: "monitor", weight: 6 },
    { term: "beep", weight: 8 },
    { term: "sursa", weight: 6 },
    { term: "ram", weight: 6 },
    { term: "bios", weight: 7 },
  ],
  NETWORKS: [
    { term: "retea", weight: 7 },
    { term: "network", weight: 7 },
    { term: "dns", weight: 9 },
    { term: "dhcp", weight: 9 },
    { term: "169.254", weight: 10 },
    { term: "ipconfig", weight: 8 },
    { term: "mapped drive", weight: 9 },
    { term: "unitate de retea", weight: 9 },
    { term: "folder partajat", weight: 8 },
    { term: "lan", weight: 6 },
    { term: "switch", weight: 6 },
    { term: "cablu", weight: 4 },
    { term: "internet", weight: 5 },
  ],
  ROUTERS: [
    { term: "router", weight: 10 },
    { term: "mikrotik", weight: 10 },
    { term: "cisco", weight: 7 },
    { term: "wan", weight: 9 },
    { term: "failover", weight: 10 },
    { term: "fibra", weight: 8 },
    { term: "fiber", weight: 8 },
    { term: "digi", weight: 7 },
    { term: "orange", weight: 6 },
    { term: "ont", weight: 9 },
    { term: "los", weight: 8 },
    { term: "gateway", weight: 7 },
  ],
  FIREWALLS: [
    { term: "firewall", weight: 10 },
    { term: "fortigate", weight: 10 },
    { term: "forticlient", weight: 10 },
    { term: "vpn", weight: 10 },
    { term: "anaf", weight: 10 },
    { term: "e-factura", weight: 10 },
    { term: "efactura", weight: 10 },
    { term: "spv", weight: 8 },
    { term: "tunel", weight: 8 },
    { term: "tunnel", weight: 8 },
    { term: "blocat", weight: 5 },
    { term: "blocked", weight: 5 },
    { term: "10443", weight: 9 },
  ],
  SERVERS: [
    { term: "server", weight: 9 },
    { term: "rdp", weight: 10 },
    { term: "remote desktop", weight: 10 },
    { term: "3389", weight: 10 },
    { term: "sql", weight: 9 },
    { term: "mssql", weight: 10 },
    { term: "erp", weight: 8 },
    { term: "poweredge", weight: 9 },
    { term: "1433", weight: 9 },
    { term: "serviciu", weight: 5 },
    { term: "baza de date", weight: 8 },
    { term: "database", weight: 8 },
  ],
  DATA_STORAGE: [
    { term: "nas", weight: 10 },
    { term: "san", weight: 9 },
    { term: "synology", weight: 10 },
    { term: "qnap", weight: 10 },
    { term: "raid", weight: 10 },
    { term: "degraded", weight: 10 },
    { term: "smb", weight: 8 },
    { term: "access denied", weight: 8 },
    { term: "permisiuni", weight: 7 },
    { term: "stocare", weight: 8 },
    { term: "storage", weight: 8 },
    { term: "hard disk", weight: 6 },
    { term: "smart", weight: 6 },
  ],
  VIDEO_CAMERAS: [
    { term: "camera", weight: 10 },
    { term: "camere", weight: 10 },
    { term: "cctv", weight: 10 },
    { term: "nvr", weight: 10 },
    { term: "dvr", weight: 10 },
    { term: "hikvision", weight: 10 },
    { term: "dahua", weight: 10 },
    { term: "poe", weight: 9 },
    { term: "no video", weight: 10 },
    { term: "fara semnal", weight: 9 },
    { term: "nu are semnal", weight: 9 },
    { term: "supraveghere", weight: 9 },
    { term: "rtsp", weight: 9 },
    { term: "rampa", weight: 5 },
  ],
};

function inferPriority(normalizedQuery: string, category: ItCategory): TicketPriority {
  const criticalHints = [
    "urgent",
    "critic",
    "critical",
    "blocat complet",
    "down",
    "picat",
    "raid",
    "degraded",
    "casierie",
    "bon fiscal",
    "nu merge nimic",
    "toata firma",
  ];
  if (criticalHints.some((h) => normalizedQuery.includes(h))) {
    return "CRITICAL";
  }
  if (
    category === "DATECS_PRINTERS" ||
    category === "SERVERS" ||
    category === "FIREWALLS" ||
    category === "ROUTERS"
  ) {
    return "HIGH";
  }
  return "MEDIUM";
}

export async function runOfflineTriage(
  rawQuery: string,
  locale: "ro" | "en"
): Promise<TriageResult> {
  const normalized = normalizeText(rawQuery);
  const tokens = normalized.split(" ").filter((t) => t.length >= 2);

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
        tagsJson: true,
      },
    }),
  ]);

  // Score categories using weighted synonyms & stems
  const categoryScores = new Map<ItCategory, number>();
  for (const [cat, rules] of Object.entries(CATEGORY_KEYWORDS) as Array<
    [ItCategory, Array<{ term: string; weight: number }>]
  >) {
    let score = 0;
    for (const rule of rules) {
      if (normalized.includes(rule.term)) {
        score += rule.weight;
      }
    }
    categoryScores.set(cat, score);
  }

  // Score playbooks combining category weight + direct text overlap
  const scoredPlaybooks = playbooks
    .map((pb) => {
      let score = (categoryScores.get(pb.category as ItCategory) ?? 0) * 1.5;
      const haystack = normalizeText(
        `${pb.titleRo} ${pb.titleEn} ${pb.summaryRo} ${pb.summaryEn}`
      );
      for (const tok of tokens) {
        if (haystack.includes(tok)) score += 3;
      }
      return { pb, score };
    })
    .sort((a, b) => b.score - a.score);

  const bestPlaybookEntry = scoredPlaybooks[0];
  const detectedCategory = (
    bestPlaybookEntry && bestPlaybookEntry.score > 0
      ? bestPlaybookEntry.pb.category
      : "LAPTOPS"
  ) as ItCategory;

  const matchedPlaybook =
    bestPlaybookEntry && bestPlaybookEntry.score >= 3
      ? bestPlaybookEntry.pb
      : playbooks[0] ?? null;

  // Score KB articles
  const scoredArticles = articles
    .map((art) => {
      let score = art.category === detectedCategory ? 12 : 0;
      score += categoryScores.get(art.category as ItCategory) ?? 0;
      const tags = parseTagsJson(art.tagsJson).join(" ");
      const haystack = normalizeText(
        `${art.titleRo} ${art.titleEn} ${art.summaryRo} ${art.summaryEn} ${tags}`
      );
      for (const tok of tokens) {
        if (haystack.includes(tok)) score += 3;
      }
      return { art, score };
    })
    .filter((entry) => entry.score >= 6)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((e) => ({
      slug: e.art.slug,
      category: e.art.category,
      titleRo: e.art.titleRo,
      titleEn: e.art.titleEn,
      summaryRo: e.art.summaryRo,
      summaryEn: e.art.summaryEn,
    }));

  const rawScore = bestPlaybookEntry?.score ?? 0;
  const confidence = Math.min(98, Math.max(35, Math.round(35 + rawScore * 2.2)));
  const suggestedPriority = inferPriority(normalized, detectedCategory);

  const pbTitle = matchedPlaybook
    ? locale === "ro"
      ? matchedPlaybook.titleRo
      : matchedPlaybook.titleEn
    : "";

  const summary =
    locale === "ro"
      ? matchedPlaybook
        ? `Am identificat cel mai probabil categoria potrivită și îți recomand să începi diagnosticul ghidat „${pbTitle}”. Dacă pașii nu rezolvă incidentul, poți crea direct un tichet pre-completat.`
        : "Nu am găsit un ghid exact pentru descrierea ta. Poți deschide direct un tichet IT pre-completat către echipa de suport."
      : matchedPlaybook
        ? `I matched your issue to the most relevant category and recommend starting the guided playbook "${pbTitle}". If that does not resolve the problem, you can open a pre-filled IT ticket in one click.`
        : "No exact playbook matched your description. You can create a pre-filled IT support ticket directly.";

  const cleanTitle = rawQuery.trim().slice(0, 90);

  return {
    engine: "offline",
    detectedCategory,
    suggestedPriority,
    confidence,
    summary,
    matchedPlaybook,
    matchedArticles: scoredArticles,
    ticketDraft: {
      title:
        cleanTitle.length >= 6
          ? cleanTitle
          : locale === "ro"
            ? `Incident IT — ${pbTitle || detectedCategory}`
            : `IT Incident — ${pbTitle || detectedCategory}`,
      description: rawQuery.trim(),
      category: detectedCategory,
      priority: suggestedPriority,
    },
  };
}
