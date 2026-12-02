import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/guards";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;
  return NextResponse.json({ data: auth.user });
}
