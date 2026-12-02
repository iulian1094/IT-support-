import { describe, expect, it } from "vitest";
import { signSessionToken, verifySessionToken } from "@/lib/auth/session";
import { isTechOrAdmin } from "@/lib/auth/guards";

describe("Edge-Safe Auth (jose JWT) & RBAC Helpers", () => {
  it("signs and verifies a valid session JWT round-trip", async () => {
    const token = await signSessionToken({
      sub: "user_123",
      email: "tech@marelvi.ro",
      name: "Mihai Ionescu",
      role: "TECHNICIAN",
      department: "IT Field Support",
    });

    const decoded = await verifySessionToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.sub).toBe("user_123");
    expect(decoded?.email).toBe("tech@marelvi.ro");
    expect(decoded?.role).toBe("TECHNICIAN");
  });

  it("rejects tampered or empty tokens", async () => {
    expect(await verifySessionToken(undefined)).toBeNull();
    expect(await verifySessionToken("not.a.valid.jwt")).toBeNull();
  });

  it("enforces role hierarchy via isTechOrAdmin", () => {
    expect(isTechOrAdmin("EMPLOYEE")).toBe(false);
    expect(isTechOrAdmin("TECHNICIAN")).toBe(true);
    expect(isTechOrAdmin("ADMIN")).toBe(true);
  });
});
