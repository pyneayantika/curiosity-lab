/**
 * Analytics events: event names and anonymous ids only, never child content (CLAUDE.md section 5).
 * PostHog is connected in Session 7; until then events are collected by the optional sink (tests).
 */
export type EventName =
  | "spark_opened"
  | "spark_completed"
  | "mission_found"
  | "question_asked"
  | "wonder_answered"
  | "card_viewed"
  | "card_talked"
  | "answer_flagged"
  | "ai_fallback";

export type EventProps = Record<string, string | number | boolean>;

export type TrackFn = (name: EventName, props?: EventProps) => void;

/** No-op until Session 7. Kept as one place so every event goes through the same rules. */
export const trackEvent: TrackFn = () => {};
