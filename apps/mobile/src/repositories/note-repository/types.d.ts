import type { NoteRepository } from ".";

declare global {
  type NoteDateRange = { start: Date; end: Date };
  type ProfileData = ReturnType<typeof NoteRepository.profileData>;
  type ProfileMediaItem = ProfileData["media"][number];
}
