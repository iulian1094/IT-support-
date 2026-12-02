import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import type { SessionUser, UserRole } from "@/types/domain";

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireApiAuth(): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireApiRole(
  allowedRoles: readonly UserRole[]
): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const auth = await requireApiAuth();
  if (auth.error) return auth;
  if (!allowedRoles.includes(auth.user.role)) {
    return {
      error: NextResponse.json(
        { error: "Forbidden. Insufficient permissions." },
        { status: 403 }
      ),
    };
  }
  return { user: auth.user };
}

export function isTechOrAdmin(role: UserRole): boolean {
  return role === "TECHNICIAN" || role === "ADMIN";
}
