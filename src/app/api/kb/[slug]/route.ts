import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isTechOrAdmin, requireApiAuth, requireApiRole } from "@/lib/auth/guards";
import { parseTagsJson, updateKbArticleSchema } from "@/lib/kb/validation";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  const staff = isTechOrAdmin(auth.user.role);

  const article = await prisma.knowledgeArticle.findUnique({
    where: { slug },
    include: {
      author: { select: { id: true, name: true } },
    },
  });

  if (!article || (!article.isPublished && !staff)) {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }

  await prisma.knowledgeArticle.update({
    where: { id: article.id },
    data: { viewCount: { increment: 1 } },
  });

  return NextResponse.json({
    data: {
      ...article,
      viewCount: article.viewCount + 1,
      tags: parseTagsJson(article.tagsJson),
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireApiRole(["TECHNICIAN", "ADMIN"]);
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateKbArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const d = parsed.data;
  try {
    const updated = await prisma.knowledgeArticle.update({
      where: { slug },
      data: {
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.titleRo !== undefined ? { titleRo: d.titleRo } : {}),
        ...(d.titleEn !== undefined ? { titleEn: d.titleEn } : {}),
        ...(d.summaryRo !== undefined ? { summaryRo: d.summaryRo } : {}),
        ...(d.summaryEn !== undefined ? { summaryEn: d.summaryEn } : {}),
        ...(d.contentRo !== undefined ? { contentRo: d.contentRo } : {}),
        ...(d.contentEn !== undefined ? { contentEn: d.contentEn } : {}),
        ...(d.tags !== undefined ? { tagsJson: JSON.stringify(d.tags) } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
      },
      include: {
        author: { select: { id: true, name: true } },
      },
    });
    return NextResponse.json({
      data: {
        ...updated,
        tags: parseTagsJson(updated.tagsJson),
      },
    });
  } catch {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireApiRole(["TECHNICIAN", "ADMIN"]);
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  try {
    await prisma.knowledgeArticle.delete({ where: { slug } });
    return NextResponse.json({ data: { deleted: true } });
  } catch {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }
}
