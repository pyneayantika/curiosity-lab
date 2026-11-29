/**
 * Photo checks and metadata removal, done on the server before a photo goes anywhere
 * (CLAUDE.md section 5). Only JPEG and PNG under 4 MB are accepted. Every metadata block
 * (EXIF, GPS, XMP, IPTC, comments, text chunks) is removed; only the picture itself is kept.
 */

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export type ImageType = "image/jpeg" | "image/png";

/** Reads the first bytes of the file itself (not its name or claimed type). */
export function detectImageType(bytes: Uint8Array): ImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= 8 && png.every((b, i) => bytes[i] === b)) {
    return "image/png";
  }
  return null;
}

/** JPEG: drop APP1 to APP15 (EXIF, GPS, XMP, IPTC...) and comments. Keep APP0 (JFIF) and image data. */
export function stripJpegMetadata(bytes: Uint8Array): Uint8Array {
  const out: Uint8Array[] = [bytes.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= bytes.length) {
    if (bytes[i] !== 0xff) {
      throw new Error("Not a valid JPEG.");
    }
    const marker = bytes[i + 1] ?? 0;
    if (marker === 0xda) {
      // Start of scan: the rest is compressed picture data.
      out.push(bytes.subarray(i));
      return concat(out);
    }
    const length = ((bytes[i + 2] ?? 0) << 8) | (bytes[i + 3] ?? 0);
    if (length < 2 || i + 2 + length > bytes.length) {
      throw new Error("Not a valid JPEG.");
    }
    const isMetadata = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
    if (!isMetadata) {
      out.push(bytes.subarray(i, i + 2 + length));
    }
    i += 2 + length;
  }
  throw new Error("Not a valid JPEG.");
}

/** PNG chunks that carry metadata (text, EXIF, time). Everything else is picture data. */
const PNG_METADATA_CHUNKS = new Set(["eXIf", "tEXt", "zTXt", "iTXt", "tIME"]);

export function stripPngMetadata(bytes: Uint8Array): Uint8Array {
  const out: Uint8Array[] = [bytes.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= bytes.length) {
    const length = new DataView(bytes.buffer, bytes.byteOffset + i, 4).getUint32(0);
    const type = String.fromCharCode(...bytes.subarray(i + 4, i + 8));
    const end = i + 12 + length;
    if (end > bytes.length) {
      throw new Error("Not a valid PNG.");
    }
    if (!PNG_METADATA_CHUNKS.has(type)) {
      out.push(bytes.subarray(i, end));
    }
    i = end;
    if (type === "IEND") {
      return concat(out);
    }
  }
  throw new Error("Not a valid PNG.");
}

export type CleanImage = { type: ImageType; bytes: Uint8Array };

export type ImageCheck = { ok: true; image: CleanImage } | { ok: false; reason: "type" | "size" | "invalid" };

/** Validates and cleans an uploaded photo. */
export function cleanImage(bytes: Uint8Array): ImageCheck {
  if (bytes.length === 0 || bytes.length >= MAX_IMAGE_BYTES) {
    return { ok: false, reason: "size" };
  }
  const type = detectImageType(bytes);
  if (!type) {
    return { ok: false, reason: "type" };
  }
  try {
    const cleaned = type === "image/jpeg" ? stripJpegMetadata(bytes) : stripPngMetadata(bytes);
    return { ok: true, image: { type, bytes: cleaned } };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}
