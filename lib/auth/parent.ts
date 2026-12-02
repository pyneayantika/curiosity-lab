import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ChildSummary = {
  id: string;
  nickname: string;
  age_band: string;
  avatar: string;
  onboarded_at: string | null;
};

/** Signed-in parent with a Supabase client that acts as them (RLS applies). */
export async function requireParent() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    redirect("/sign-in");
  }
  return { supabase, user: data.user };
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** True when this parent has a consent record. Throws on database errors. */
export async function hasConsent(supabase: Supabase, parentId: string): Promise<boolean> {
  const { count, error } = await supabase
    .from("consents")
    .select("id", { count: "exact", head: true })
    .eq("parent_id", parentId);
  if (error) {
    throw new Error("Could not check consent.");
  }
  return (count ?? 0) > 0;
}

/** Signed-in parent who has consented; otherwise sends them to the right step. */
export async function requireConsentedParent() {
  const ctx = await requireParent();
  if (!(await hasConsent(ctx.supabase, ctx.user.id))) {
    redirect("/consent");
  }
  return ctx;
}

/**
 * Like requireConsentedParent, but also runs another lookup at the same time as the
 * consent check, saving a round trip to the database on every kid page.
 */
export async function requireConsentedParentWith<T>(
  lookup: (supabase: Supabase, userId: string) => Promise<T>,
) {
  const ctx = await requireParent();
  const [consented, value] = await Promise.all([hasConsent(ctx.supabase, ctx.user.id), lookup(ctx.supabase, ctx.user.id)]);
  if (!consented) {
    redirect("/consent");
  }
  return { ...ctx, value };
}

export async function listChildren(supabase: Supabase): Promise<ChildSummary[]> {
  const { data, error } = await supabase
    .from("children")
    .select("id, nickname, age_band, avatar, onboarded_at")
    .order("created_at", { ascending: true });
  if (error) {
    throw new Error("Could not load children.");
  }
  return data ?? [];
}
