import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth/guards";
import { runSmartTriage } from "@/lib/triage/gemini";

export const runtime = "nodejs";

const triageRequestSchema = z.object({
  query: z.string().trim().min(3, "Describe your issue in at least 3 characters").max(1000),
  locale: z.enum(["ro", "en"]).optional().default("ro"),
});

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = triageRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid triage query.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const result = await runSmartTriage(parsed.data.query, parsed.data.locale);
  return NextResponse.json({ data: result });
}
