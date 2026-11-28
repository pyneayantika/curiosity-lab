import { z } from "zod";

/** Avatars a child can pick. Ids must match the check in the children migration. */
export const AVATARS = [
  { id: "butterfly", emoji: "🦋", label: "Butterfly" },
  { id: "ladybird", emoji: "🐞", label: "Ladybird" },
  { id: "bee", emoji: "🐝", label: "Bee" },
  { id: "bird", emoji: "🐦", label: "Bird" },
  { id: "tortoise", emoji: "🐢", label: "Tortoise" },
  { id: "snail", emoji: "🐌", label: "Snail" },
  { id: "sunflower", emoji: "🌻", label: "Sunflower" },
  { id: "tree", emoji: "🌳", label: "Tree" },
  { id: "mushroom", emoji: "🍄", label: "Mushroom" },
  { id: "squirrel", emoji: "🐿️", label: "Squirrel" },
] as const;

export type AvatarId = (typeof AVATARS)[number]["id"];

export const AGE_BANDS = [
  { id: "6-8", label: "6 to 8 years" },
  { id: "9-11", label: "9 to 11 years" },
] as const;

export type AgeBandId = (typeof AGE_BANDS)[number]["id"];

/** The pilot runs in Pune only. */
export const PILOT_CITY = "Pune";

const avatarIds = AVATARS.map((a) => a.id) as [AvatarId, ...AvatarId[]];
const ageBandIds = AGE_BANDS.map((a) => a.id) as [AgeBandId, ...AgeBandId[]];

/** Letters (any language), spaces, hyphens and apostrophes. No numbers or "@". */
const NICKNAME_PATTERN = /^[\p{L}\p{M}' -]+$/u;

/**
 * The only child data we accept (CLAUDE.md section 5).
 * strictObject rejects any extra field, such as a full name or school.
 */
export const childProfileSchema = z.strictObject({
  nickname: z
    .string()
    .trim()
    .min(1, "Please add a nickname.")
    .max(20, "Please keep the nickname to 20 letters or fewer.")
    .regex(NICKNAME_PATTERN, "Please use letters only, no numbers or symbols."),
  ageBand: z.enum(ageBandIds, "Please choose an age group."),
  avatar: z.enum(avatarIds, "Please choose an avatar."),
});

export type ChildProfileInput = z.infer<typeof childProfileSchema>;

export function findAvatar(id: string) {
  return AVATARS.find((a) => a.id === id);
}
