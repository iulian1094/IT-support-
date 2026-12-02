import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth/guards";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const roleFilter = searchParams.get("role");

  const where =
    roleFilter === "STAFF"
      ? { role: { in: ["TECHNICIAN", "ADMIN"] } }
      : roleFilter
        ? { role: roleFilter }
        : {};

  const users = await prisma.user.findMany({
    where,
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      specialty: true,
    },
  });

  return NextResponse.json({ data: users });
}
