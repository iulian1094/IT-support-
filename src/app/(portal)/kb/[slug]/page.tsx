import React from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isTechOrAdmin } from "@/lib/auth/guards";
import { parseTagsJson } from "@/lib/kb/validation";
import { KbArticleClient } from "@/components/kb/KbArticleClient";

export default async function KbArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { slug } = await params;
  const staff = isTechOrAdmin(user.role);

  const article = await prisma.knowledgeArticle.findUnique({
    where: { slug },
    include: { author: { select: { name: true } } },
  });

  if (!article || (!article.isPublished && !staff)) {
    notFound();
  }

  await prisma.knowledgeArticle.update({
    where: { id: article.id },
    data: { viewCount: { increment: 1 } },
  });

  return (
    <KbArticleClient
      role={user.role}
      article={{
        id: article.id,
        slug: article.slug,
        category: article.category,
        titleRo: article.titleRo,
        titleEn: article.titleEn,
        summaryRo: article.summaryRo,
        summaryEn: article.summaryEn,
        contentRo: article.contentRo,
        contentEn: article.contentEn,
        tags: parseTagsJson(article.tagsJson),
        isPublished: article.isPublished,
        viewCount: article.viewCount + 1,
        author: article.author,
        updatedAt: article.updatedAt.toISOString(),
      }}
    />
  );
}
