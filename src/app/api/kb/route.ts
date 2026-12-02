import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isTechOrAdmin, requireApiAuth, requireApiRole } from "@/lib/auth/guards";
import {
  createKbArticleSchema,
  parseTagsJson,
  slugifyTitle,
} from "@/lib/kb/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const staff = isTechOrAdmin(auth.user.role);
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const tag = searchParams.get("tag")?.trim().toLowerCase();
  const q = searchParams.get("q")?.trim().toLowerCase();

  const articles = await prisma.knowledgeArticle.findMany({
    where: {
      ...(staff ? {} : { isPublished: true }),
      ...(category && category !== "ALL" ? { category } : {}),
    },
    orderBy: [{ updatedAt: "desc" }],
    include: {
      author: { select: { id: true, name: true } },
    },
  });

  const filtered = articles.filter((a) => {
    const tags = parseTagsJson(a.tagsJson);
    if (tag && !tags.some((t) => t.toLowerCase() === tag)) {
      return false;
    }
    if (!q) return true;
    return (
      a.titleRo.toLowerCase().includes(q) ||
      a.titleEn.toLowerCase().includes(q) ||
      a.summaryRo.toLowerCase().includes(q) ||
      a.summaryEn.toLowerCase().includes(q) ||
      a.contentRo.toLowerCase().includes(q) ||
      a.contentEn.toLowerCase().includes(q) ||
      tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return NextResponse.json({
    data: filtered.map((a) => ({
      id: a.id,
      slug: a.slug,
      category: a.category,
      titleRo: a.titleRo,
      titleEn: a.titleEn,
      summaryRo: a.summaryRo,
      summaryEn: a.summaryEn,
      tags: parseTagsJson(a.tagsJson),
      isPublished: a.isPublished,
      viewCount: a.viewCount,
      author: a.author,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["TECHNICIAN", "ADMIN"]);
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = createKbArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const baseSlug =
    d.slug && d.slug.length > 0
      ? d.slug
      : slugifyTitle(d.titleEn || d.titleRo) || `article-${Date.now()}`;

  let uniqueSlug = baseSlug;
  const existing = await prisma.knowledgeArticle.findUnique({
    where: { slug: uniqueSlug },
    select: { id: true },
  });
  if (existing) {
    uniqueSlug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  const created = await prisma.knowledgeArticle.create({
    data: {
      slug: uniqueSlug,
      category: d.category,
      titleRo: d.titleRo,
      titleEn: d.titleEn,
      summaryRo: d.summaryRo,
      summaryEn: d.summaryEn,
      contentRo: d.contentRo,
      contentEn: d.contentEn,
      tagsJson: JSON.stringify(d.tags),
      isPublished: d.isPublished,
      authorId: auth.user.sub,
    },
    include: {
      author: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(
    {
      data: {
        ...created,
        tags: parseTagsJson(created.tagsJson),
      },
    },
    { status: 201 }
  );
}
