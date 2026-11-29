import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { answerQuestion, type InputType } from "@/lib/ai/ask";
import { callChatModel } from "@/lib/ai/client";
import { cleanImage, MAX_IMAGE_BYTES, type CleanImage } from "@/lib/ai/image";
import { ERROR_LINE, MAX_QUESTION_CHARS, type AskResponse } from "@/lib/ai/schema";
import { trackEvent } from "@/lib/analytics/events";
import { getActiveChild } from "@/lib/kid/active-child";
import { createClient } from "@/lib/supabase/server";

export const maxDuration = 30;

const fieldsSchema = z.strictObject({
  question: z.string().trim().max(MAX_QUESTION_CHARS).optional(),
  inputType: z.enum(["text", "voice", "photo"]),
});

const reply = (body: AskResponse, status = 200) => NextResponse.json(body, { status });
const badRequest = (message: string, status = 400) => reply({ kind: "error", message }, status);

/**
 * POST /api/ask (multipart form: question?, inputType, photo?).
 * Server only: the AI key never reaches the browser. Never logs question text or photos.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      return badRequest("Ask a grown-up to sign in first.", 401);
    }
    const child = await getActiveChild(supabase);
    if (!child) {
      return badRequest("Ask a grown-up to pick your name first.", 403);
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return badRequest(ERROR_LINE);
    }

    const text: Record<string, string> = {};
    let photo: File | null = null;
    for (const [key, value] of form.entries()) {
      if (key === "photo" && value instanceof File) {
        photo = value;
      } else if (typeof value === "string") {
        text[key] = value;
      } else {
        return badRequest(ERROR_LINE);
      }
    }
    const fields = fieldsSchema.safeParse(text);
    if (!fields.success) {
      return badRequest("That question is a bit too long. Try a shorter one!");
    }

    let image: CleanImage | null = null;
    if (photo) {
      if (photo.size >= MAX_IMAGE_BYTES) {
        return badRequest("That photo is too big. Try another one!", 413);
      }
      const checked = cleanImage(new Uint8Array(await photo.arrayBuffer()));
      if (!checked.ok) {
        return badRequest(
          checked.reason === "size" ? "That photo is too big. Try another one!" : "Please use a JPEG or PNG photo.",
          checked.reason === "size" ? 413 : 415,
        );
      }
      image = checked.image;
    }

    const question = fields.data.question || null;
    if (!question && !image) {
      return badRequest("Ask Pip a question or take a photo first!");
    }

    const { data: profile, error: profileError } = await supabase
      .from("children")
      .select("age_band")
      .eq("id", child.id)
      .single();
    const { data: used, error: countError } = await supabase.rpc("questions_asked_today", { p_child_id: child.id });
    if (profileError || countError || (profile.age_band !== "6-8" && profile.age_band !== "9-11")) {
      return reply({ kind: "error", message: ERROR_LINE }, 500);
    }

    const inputType: InputType = fields.data.inputType;
    const result = await answerQuestion(
      { question, image, inputType },
      { ageBand: profile.age_band, questionsToday: Number(used ?? 0), callModel: (m) => callChatModel(m), track: trackEvent },
    );

    if (result.journal) {
      // Best effort: the child still sees the answer if saving fails. The database enforces the daily limit too.
      await supabase.from("questions").insert({ child_id: child.id, ...result.journal });
    }
    trackEvent("question_asked", { input: inputType });
    return reply(result.response);
  } catch {
    return reply({ kind: "error", message: ERROR_LINE }, 500);
  }
}
