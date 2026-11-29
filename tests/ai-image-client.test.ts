import { describe, expect, it, vi } from "vitest";
import { AiBusyError, AiError, callChatModel, readAiEnv } from "@/lib/ai/client";
import { cleanImage, detectImageType, MAX_IMAGE_BYTES } from "@/lib/ai/image";

const bytes = (...parts: number[][]) => new Uint8Array(parts.flat());
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const contains = (hay: Uint8Array, needle: number[]) =>
  hay.some((_, i) => needle.every((b, j) => hay[i + j] === b));

/** A JPEG with JFIF, an EXIF block holding GPS text, a comment, then picture data. */
function jpegWithGps(): Uint8Array {
  const exif = [...ascii("Exif\0\0"), ...ascii("GPS 18.5204N 73.8567E")];
  const comment = ascii("taken at home");
  return bytes(
    [0xff, 0xd8],
    [0xff, 0xe0, 0x00, 0x10], ascii("JFIF\0"), [1, 1, 0, 0, 1, 0, 1, 0, 0],
    [0xff, 0xe1, 0x00, exif.length + 2], exif,
    [0xff, 0xfe, 0x00, comment.length + 2], comment,
    [0xff, 0xdb, 0x00, 0x04, 0x00, 0x00],
    [0xff, 0xda, 0x00, 0x02, 0x12, 0x34, 0xff, 0xd9],
  );
}

function pngChunk(type: string, data: number[]) {
  return [...u32(data.length), ...ascii(type), ...data, 0, 0, 0, 0];
}

/** A PNG with an eXIf chunk (GPS) and a tEXt chunk, around the picture chunks. */
function pngWithGps(): Uint8Array {
  return bytes(
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    pngChunk("IHDR", [0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0]),
    pngChunk("eXIf", ascii("GPS 18.5204N 73.8567E")),
    pngChunk("tEXt", ascii("Location\0Pune home")),
    pngChunk("IDAT", [1, 2, 3]),
    pngChunk("IEND", []),
  );
}

describe("photo checks and EXIF stripping (CLAUDE.md section 5)", () => {
  it("removes EXIF/GPS and comments from a JPEG, keeping the picture", () => {
    const input = jpegWithGps();
    expect(contains(input, ascii("GPS"))).toBe(true);
    const result = cleanImage(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.image.type).toBe("image/jpeg");
    expect(contains(result.image.bytes, ascii("GPS"))).toBe(false);
    expect(contains(result.image.bytes, ascii("Exif"))).toBe(false);
    expect(contains(result.image.bytes, ascii("taken at home"))).toBe(false);
    expect(contains(result.image.bytes, ascii("JFIF"))).toBe(true);
    expect(contains(result.image.bytes, [0xff, 0xda, 0x00, 0x02, 0x12, 0x34])).toBe(true);
  });

  it("removes eXIf and text chunks from a PNG, keeping the picture", () => {
    const result = cleanImage(pngWithGps());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.image.type).toBe("image/png");
    expect(contains(result.image.bytes, ascii("GPS"))).toBe(false);
    expect(contains(result.image.bytes, ascii("Pune home"))).toBe(false);
    expect(contains(result.image.bytes, ascii("IDAT"))).toBe(true);
    expect(contains(result.image.bytes, ascii("IEND"))).toBe(true);
  });

  it("accepts only real JPEG or PNG files, judged by their content", () => {
    expect(detectImageType(bytes(ascii("GIF89a")))).toBeNull();
    expect(cleanImage(bytes(ascii("<svg></svg>")))).toEqual({ ok: false, reason: "type" });
    expect(cleanImage(bytes([0xff, 0xd8, 0xff, 0xe1, 0xff, 0xff]))).toEqual({ ok: false, reason: "invalid" });
  });

  it("rejects photos of 4 MB or more, and empty files", () => {
    const big = new Uint8Array(MAX_IMAGE_BYTES);
    big.set([0xff, 0xd8, 0xff]);
    expect(cleanImage(big)).toEqual({ ok: false, reason: "size" });
    expect(cleanImage(new Uint8Array())).toEqual({ ok: false, reason: "size" });
  });
});

describe("OpenAI-compatible client", () => {
  const env = { AI_BASE_URL: "https://ai.example.test/v1/", AI_MODEL: "test-model", AI_API_KEY: "test-key" };
  const ok = (content: string) =>
    new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });

  it("reads provider settings from env vars only", () => {
    expect(readAiEnv(env)).toEqual(env);
    expect(readAiEnv({})).toBeNull();
  });

  it("calls {AI_BASE_URL}/chat/completions with the model and a JSON reply format", async () => {
    const fetchImpl = vi.fn(async () => ok('{"status":"unsure"}'));
    await expect(callChatModel([{ role: "system", content: "hi" }], env, fetchImpl)).resolves.toBe('{"status":"unsure"}');
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://ai.example.test/v1/chat/completions");
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer test-key");
    const body = JSON.parse(String(init.body));
    expect(body.model).toBe("test-model");
    expect(body.response_format).toEqual({ type: "json_object" });
  });

  it("turns HTTP 429 into a busy error", async () => {
    const fetchImpl = vi.fn(async () => new Response("slow down", { status: 429 }));
    await expect(callChatModel([], env, fetchImpl)).rejects.toBeInstanceOf(AiBusyError);
  });

  it("turns other failures into an AI error", async () => {
    await expect(callChatModel([], null)).rejects.toBeInstanceOf(AiError);
    await expect(callChatModel([], env, vi.fn(async () => new Response("", { status: 500 })))).rejects.toBeInstanceOf(AiError);
    await expect(callChatModel([], env, vi.fn(async () => ok("")))).rejects.toBeInstanceOf(AiError);
    await expect(callChatModel([], env, vi.fn(async () => Promise.reject(new Error("offline"))))).rejects.toBeInstanceOf(AiError);
  });
});
