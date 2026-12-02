import { cookies } from "next/headers";
import { z } from "zod";
import type { createClient } from "@/lib/supabase/server";

/** Which child is using the phone right now. Holds only the child's random id. */
export const ACTIVE_CHILD_COOKIE = "cl_active_child";
const TWELVE_HOURS = 60 * 60 * 12;

export const childIdSchema = z.uuid();

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type ActiveChild = {
  id: string;
  nickname: string;
  avatar: string;
  created_at: string;
  onboarded_at: string | null;
};

/** Loads a child only if it belongs to the signed-in parent (Row Level Security). */
export async function loadOwnChild(supabase: Supabase, childId: string): Promise<ActiveChild | null> {
  const parsed = childIdSchema.safeParse(childId);
  if (!parsed.success) {
    return null;
  }
  const { data, error } = await supabase
    .from("children")
    .select("id, nickname, avatar, created_at, onboarded_at")
    .eq("id", parsed.data)
    .maybeSingle();
  if (error) {
    throw new Error("Could not load child.");
  }
  return data;
}

export async function setActiveChildCookie(childId: string) {
  const store = await cookies();
  store.set(ACTIVE_CHILD_COOKIE, childId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TWELVE_HOURS,
  });
}

export async function getActiveChild(supabase: Supabase): Promise<ActiveChild | null> {
  const store = await cookies();
  const id = store.get(ACTIVE_CHILD_COOKIE)?.value;
  return id ? loadOwnChild(supabase, id) : null;
}
