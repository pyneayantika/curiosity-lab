import { CONTENT_LEVELS, type ContentLevel } from "./schema";

type Reviewable = { review: { status: ContentLevel } };

const rank = (level: ContentLevel) => CONTENT_LEVELS.indexOf(level);

/**
 * The lowest trust level the app may show. Set CONTENT_LEVEL explicitly per environment.
 * If it is missing, production fails safe to "verified" and previews and local development show everything.
 */
export function minContentLevel(
  env: { CONTENT_LEVEL?: string; VERCEL_ENV?: string } = { CONTENT_LEVEL: process.env.CONTENT_LEVEL, VERCEL_ENV: process.env.VERCEL_ENV },
): ContentLevel {
  const configured = CONTENT_LEVELS.find((level) => level === env.CONTENT_LEVEL);
  if (configured) return configured;
  return env.VERCEL_ENV === "production" ? "verified" : "draft";
}

/** Items at or above the given trust level. */
export function visible<T extends Reviewable>(items: readonly T[], minLevel: ContentLevel = minContentLevel()): T[] {
  return items.filter((item) => rank(item.review.status) >= rank(minLevel));
}
