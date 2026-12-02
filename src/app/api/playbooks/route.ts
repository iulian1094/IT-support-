import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth/guards";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.trim().toLowerCase();

  const playbooks = await prisma.playbook.findMany({
    where: category ? { category } : {},
    orderBy: { category: "asc" },
  });

  const filtered = q
    ? playbooks.filter(
        (pb) =>
          pb.titleRo.toLowerCase().includes(q) ||
          pb.titleEn.toLowerCase().includes(q) ||
          pb.summaryRo.toLowerCase().includes(q) ||
          pb.summaryEn.toLowerCase().includes(q) ||
          pb.category.toLowerCase().includes(q)
      )
    : playbooks;

  return NextResponse.json({
    data: filtered.map((pb) => ({
      id: pb.id,
      category: pb.category,
      slug: pb.slug,
      titleRo: pb.titleRo,
      titleEn: pb.titleEn,
      summaryRo: pb.summaryRo,
      summaryEn: pb.summaryEn,
      deflectionCount: pb.deflectionCount,
      stepsCount: Array.isArray(JSON.parse(pb.stepsJson))
        ? JSON.parse(pb.stepsJson).length
        : 0,
    })),
  });
}
