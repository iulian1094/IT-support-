import { describe, expect, it } from "vitest";
import {
  MAX_UPLOAD_BYTES,
  resolveSafeUploadPath,
  saveUploadedFile,
} from "@/lib/uploads/storage";

describe("Secure File Upload Guards", () => {
  it("rejects path-traversal attempts and non-UUID filenames", () => {
    expect(resolveSafeUploadPath("../package.json")).toBeNull();
    expect(resolveSafeUploadPath("..\\..\\etc\\passwd")).toBeNull();
    expect(resolveSafeUploadPath("arbitrary.png")).toBeNull();
    expect(
      resolveSafeUploadPath("550e8400-e29b-41d4-a716-446655440000.exe")
    ).toBeNull();

    const validPath = resolveSafeUploadPath(
      "550e8400-e29b-41d4-a716-446655440000.png"
    );
    expect(validPath).not.toBeNull();
    expect(validPath?.endsWith("/uploads/550e8400-e29b-41d4-a716-446655440000.png")).toBe(
      true
    );
  });

  it("rejects disallowed MIME types and spoofed magic bytes", async () => {
    const htmlFile = new File(["<script>alert(1)</script>"], "evil.html", {
      type: "text/html",
    });
    await expect(saveUploadedFile(htmlFile)).rejects.toThrow(
      /Unsupported file type/i
    );

    const fakePng = new File(["NOT_A_REAL_PNG_HEADER"], "fake.png", {
      type: "image/png",
    });
    await expect(saveUploadedFile(fakePng)).rejects.toThrow(/MIME type/i);
  });

  it("rejects files exceeding 5 MB", async () => {
    const oversized = new Uint8Array(MAX_UPLOAD_BYTES + 10);
    oversized[0] = 0x89;
    oversized[1] = 0x50;
    oversized[2] = 0x4e;
    oversized[3] = 0x47;
    const bigPng = new File([oversized], "huge.png", { type: "image/png" });
    await expect(saveUploadedFile(bigPng)).rejects.toThrow(/5 MB/i);
  });
});
