import { describe, expect, it } from "vitest";
import { createTicketSchema } from "@/lib/tickets/validation";
import { getTargetSpecialtyForCategory } from "@/lib/tickets/routing";
import { calculateSlaDueAt, getSlaStatus } from "@/lib/tickets/sla";
import { buildCsv, escapeCsvCell } from "@/lib/export/csv";

describe("Ticket Validation, Auto-Routing, SLA & CSV Security", () => {
  it("validates valid ticket creation payloads and rejects short titles", () => {
    const valid = createTicketSchema.safeParse({
      title: "Datecs FP700 COM4 error",
      description: "DUDE cannot open COM4 after moving the USB cable.",
      category: "DATECS_PRINTERS",
      priority: "HIGH",
      location: "HQ_RADAUTI",
    });
    expect(valid.success).toBe(true);

    const invalid = createTicketSchema.safeParse({
      title: "Hi",
      description: "short",
      category: "INVALID_CAT",
      location: "HQ_RADAUTI",
    });
    expect(invalid.success).toBe(false);
  });

  it("auto-routes Field Support vs Infrastructure categories accurately", () => {
    expect(getTargetSpecialtyForCategory("DATECS_PRINTERS")).toBe("FIELD_SUPPORT");
    expect(getTargetSpecialtyForCategory("OFFICE_PRINTERS")).toBe("FIELD_SUPPORT");
    expect(getTargetSpecialtyForCategory("LAPTOPS")).toBe("FIELD_SUPPORT");
    expect(getTargetSpecialtyForCategory("FIREWALLS")).toBe("INFRASTRUCTURE");
    expect(getTargetSpecialtyForCategory("SERVERS")).toBe("INFRASTRUCTURE");
    expect(getTargetSpecialtyForCategory("DATA_STORAGE")).toBe("INFRASTRUCTURE");
    expect(getTargetSpecialtyForCategory("VIDEO_CAMERAS")).toBe("INFRASTRUCTURE");
  });

  it("calculates priority SLA due dates and detects breaches", () => {
    const base = new Date("2026-12-02T08:00:00.000Z");
    expect(calculateSlaDueAt("CRITICAL", base).toISOString()).toBe(
      "2026-12-02T10:00:00.000Z"
    );
    expect(calculateSlaDueAt("HIGH", base).toISOString()).toBe(
      "2026-12-02T12:00:00.000Z"
    );
    expect(calculateSlaDueAt("MEDIUM", base).toISOString()).toBe(
      "2026-12-03T08:00:00.000Z"
    );
    expect(calculateSlaDueAt("LOW", base).toISOString()).toBe(
      "2026-12-05T08:00:00.000Z"
    );

    const breached = getSlaStatus(
      "2026-12-02T10:00:00.000Z",
      "IN_PROGRESS",
      new Date("2026-12-02T11:00:00.000Z")
    );
    expect(breached.state).toBe("BREACHED");
  });

  it("escapes CSV formula-injection payloads (=, +, -, @) and preserves UTF-8 BOM", () => {
    expect(escapeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(escapeCsvCell("+SUM(A1:A5)")).toBe("'+SUM(A1:A5)");
    expect(escapeCsvCell("-2+3")).toBe("'-2+3");
    expect(escapeCsvCell("@HYPERLINK()")).toBe("'@HYPERLINK()");
    expect(escapeCsvCell('Sediu "Rădăuți", HQ')).toBe('"Sediu ""Rădăuți"", HQ"');

    const csv = buildCsv(["Ticket", "Title"], [["MRV-1", "=1+1"]]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("'=1+1");
  });
});
