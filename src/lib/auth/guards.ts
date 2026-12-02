import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { SessionUser, UserRole } from "@/types/domain";

let cachedDefaultUser: SessionUser | null = null;

/**
 * Returns the default open-access Marelvi IT Portal operator backed by
 * a real database User record so all ticket/KB/audit foreign keys stay valid.
 */
export async function getCurrentUser(): Promise<SessionUser> {
  if (cachedDefaultUser) {
    return cachedDefaultUser;
  }

  const dbUser =
    (await prisma.user.findUnique({
      where: { email: "admin@marelvi.ro" },
      select: { id: true, email: true, name: true, role: true, department: true },
    })) ??
    (await prisma.user.findFirst({
      orderBy: { createdAt: "asc" },
      select: { id: true, email: true, name: true, role: true, department: true },
    }));

  if (dbUser) {
    cachedDefaultUser = {
      sub: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: "ADMIN",
      department: dbUser.department,
    };
    return cachedDefaultUser;
  }

  // Fallback if database has not been seeded yet
  return {
    sub: "default-marelvi-operator",
    email: "it@marelvi.ro",
    name: "Marelvi IT",
    role: "ADMIN",
    department: "IT & Infrastructură",
  };
}

export async function requireApiAuth(): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getCurrentUser();
  return { user };
}

export async function requireApiRole(
  _allowedRoles: readonly UserRole[]
): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  void _allowedRoles;
  const user = await getCurrentUser();
  return { user };
}

export function isTechOrAdmin(role: UserRole): boolean {
  return role === "TECHNICIAN" || role === "ADMIN";
}
