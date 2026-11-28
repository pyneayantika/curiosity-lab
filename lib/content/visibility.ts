type Reviewable = { review: { status: "draft" | "reviewed" } };

/**
 * The live app (Vercel production) shows only content a person has reviewed.
 * Previews and local development also show drafts, so they can be tested.
 */
export function showDrafts(vercelEnv: string | undefined = process.env.VERCEL_ENV): boolean {
  return vercelEnv !== "production";
}

export function visible<T extends Reviewable>(items: readonly T[], includeDrafts: boolean): T[] {
  return items.filter((item) => includeDrafts || item.review.status === "reviewed");
}
