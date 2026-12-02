import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth/guards";
import {
  getExecutiveAnalytics,
  type AnalyticsRange,
} from "@/lib/analytics/queries";
import { MARELVI_LOCATIONS } from "@/types/domain";

export const runtime = "nodejs";

const analyticsQuerySchema = z.object({
  range: z.enum(["7d", "30d", "90d", "all"]).default("30d"),
  location: z.enum(["ALL", ...MARELVI_LOCATIONS]).default("ALL"),
});

export async function GET(request: Request) {
  const auth = await requireApiRole(["TECHNICIAN", "ADMIN"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const parsed = analyticsQuerySchema.safeParse({
    range: searchParams.get("range") || "30d",
    location: searchParams.get("location") || "ALL",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid analytics filters." },
      { status: 400 }
    );
  }

  const data = await getExecutiveAnalytics(
    parsed.data.range as AnalyticsRange,
    parsed.data.location
  );

  return NextResponse.json({ data });
}
