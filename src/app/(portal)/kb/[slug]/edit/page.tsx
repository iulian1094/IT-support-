import React from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isTechOrAdmin } from "@/lib/auth/guards";
import { parseTagsJson } from "@/lib/kb/validation";
import { KbEditorClient } from "@/components/kb/KbEditorClient";
import type { ItCategory } from "@/types/domain";

export default async function EditKbArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isTechOrAdmin(user.role)) redirect("/kb");

  const { slug } = await params;
  const article = await prisma.knowledgeArticle.findUnique({ where: { slug } });
  if (!article) notFound();

  return (
    <KbEditorClient
      mode="EDIT"
      initial={{
        slug: article.slug,
        category: article.category as ItCategory,
        titleRo: article.titleRo,
        titleEn: article.titleEn,
        summaryRo: article.summaryRo,
        summaryEn: article.summaryEn,
        contentRo: article.contentRo,
        contentEn: article.contentEn,
        tags: parseTagsJson(article.tagsJson),
        isPublished: article.isPublished,
      }}
    />
  );
}
