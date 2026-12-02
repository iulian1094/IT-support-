import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

const SAFE_STORED_FILENAME_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp|pdf)$/i;

export function getUploadsDir(): string {
  if (process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.resolve("/tmp", "marelvi-uploads");
  }
  return path.resolve(process.cwd(), "uploads");
}

function verifyMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  switch (mimeType) {
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/webp":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "application/pdf":
      return buffer.subarray(0, 4).toString("ascii") === "%PDF";
    default:
      return false;
  }
}

export async function saveUploadedFile(file: File): Promise<{
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
}> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error(
      `Unsupported file type: ${file.type || "unknown"}. Allowed: PNG, JPEG, WebP, PDF.`
    );
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("File size must be between 1 byte and 5 MB.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error("File exceeds the 5 MB size limit.");
  }

  if (!verifyMagicBytes(buffer, file.type)) {
    throw new Error(
      "File content does not match the declared MIME type."
    );
  }

  const uploadsDir = getUploadsDir();
  await fs.mkdir(uploadsDir, { recursive: true });

  const storedName = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(uploadsDir, storedName);

  // Path-traversal containment check
  if (!targetPath.startsWith(`${uploadsDir}${path.sep}`)) {
    throw new Error("Invalid upload destination path.");
  }

  await fs.writeFile(targetPath, buffer, { flag: "wx" });

  const sanitizedOriginal = path
    .basename(file.name || `attachment.${ext}`)
    .replace(/[^\w.\- ()]/g, "_")
    .slice(0, 120);

  return {
    originalName: sanitizedOriginal,
    storedName,
    mimeType: file.type,
    sizeBytes: buffer.length,
  };
}

export function resolveSafeUploadPath(storedName: string): string | null {
  if (!SAFE_STORED_FILENAME_REGEX.test(storedName)) {
    return null;
  }
  const uploadsDir = getUploadsDir();
  const resolved = path.resolve(uploadsDir, storedName);
  if (!resolved.startsWith(`${uploadsDir}${path.sep}`)) {
    return null;
  }
  return resolved;
}
