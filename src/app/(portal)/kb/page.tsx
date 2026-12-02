import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isTechOrAdmin } from "@/lib/auth/guards";
import { parseTagsJson } from "@/lib/kb/validation";
import { KbCatalogClient } from "@/components/kb/KbCatalogClient";

export default async function KbPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const staff = isTechOrAdmin(user.role);
  const articles = await prisma.knowledgeArticle.findMany({
    where: staff ? {} : { isPublished: true },
    orderBy: [{ updatedAt: "desc" }],
  });

  return (
    <KbCatalogClient
      role={user.role}
      articles={articles.map((a) => ({
        id: a.id,
        slug: a.slug,
        category: a.category,
        titleRo: a.titleRo,
        titleEn: a.titleEn,
        summaryRo: a.summaryRo,
        summaryEn: a.summaryEn,
        contentRo: a.contentRo,
        contentEn: a.contentEn,
        tags: parseTagsJson(a.tagsJson),
        isPublished: a.isPublished,
        viewCount: a.viewCount,
        updatedAt: a.updatedAt.toISOString(),
      }))}
    />
  );
}
