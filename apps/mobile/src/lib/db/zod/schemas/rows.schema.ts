import {
  behaviors,
  categories,
  emotions,
  fonts,
  moods,
  noteBehaviors,
  noteEmotions,
  noteImages,
  noteReactions,
  noteReplies,
  noteReposts,
  notes,
  noteThoughts,
  profileImages,
  reactions,
  seeds,
  sessions,
  themes,
  thoughts,
  userGenders,
  userPronouns,
  users,
} from "@/lib/db/schema";
import { createSelectSchema } from "drizzle-zod";

export const userSelectBaseSchema = createSelectSchema(users).omit({
  password: true,
  uiFontOverride: true,
  noteFontOverride: true,
  lightTheme: true,
  darkTheme: true,
});
export const userGenderRowSelectSchema = createSelectSchema(userGenders);
export const userPronounRowSelectSchema = createSelectSchema(userPronouns);
export const sessionRowSelectSchema = createSelectSchema(sessions);
export const profileImageRowSelectSchema = createSelectSchema(profileImages);
export const categoryRowSelectSchema = createSelectSchema(categories);
export const moodRowSelectSchema = createSelectSchema(moods);
export const thoughtRowSelectSchema = createSelectSchema(thoughts);
export const emotionRowSelectSchema = createSelectSchema(emotions);
export const reactionRowSelectSchema = createSelectSchema(reactions);
export const behaviorRowSelectSchema = createSelectSchema(behaviors);
export const noteRowSelectSchema = createSelectSchema(notes);
export const noteBehaviorRowSelectSchema = createSelectSchema(noteBehaviors);
export const noteEmotionRowSelectSchema = createSelectSchema(noteEmotions);
export const noteImageRowSelectSchema = createSelectSchema(noteImages);
export const noteReactionRowSelectSchema = createSelectSchema(noteReactions);
export const noteReplyRowSelectSchema = createSelectSchema(noteReplies);
export const noteRepostRowSelectSchema = createSelectSchema(noteReposts);
export const noteThoughtRowSelectSchema = createSelectSchema(noteThoughts);
export const seedSelectSchema = createSelectSchema(seeds);
export const fontRowSelectSchema = createSelectSchema(fonts);
export const themeRowSelectSchema = createSelectSchema(themes);
export const themesSelectSchema = themeRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
});
export const fontSelectSchema = fontRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
  themeUiFont: themesSelectSchema.array().optional(),
  themeNoteFont: themesSelectSchema.array().optional(),
});
