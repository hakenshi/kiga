function sameItems<T>(
  items: T[],
  original: T[],
  key: (item: T) => number | string,
) {
  return (
    items.length === original.length &&
    items.every((item, i) => key(item) === key(original[i]!))
  );
}

export function selectRepost(note: Note | NoteReply) {
  if (note.noteType !== "repost" || !("repostSource" in note)) return;
  const original = note.repostSource[0]?.note;
  if (!original) return { original, showComment: true };

  // Revisitar sem comentário copia o conteúdo, mas gera novos IDs para as imagens.
  const isCopy =
    note.content === original.content &&
    note.behaviorReport === original.behaviorReport &&
    note.moodId === original.moodId &&
    sameItems(note.noteImages, original.noteImages, (item) => item.imageUrl) &&
    sameItems(
      note.noteBehaviors,
      original.noteBehaviors,
      (item) => item.behavior.id,
    ) &&
    sameItems(
      note.noteEmotions,
      original.noteEmotions,
      (item) => item.emotion.id,
    ) &&
    sameItems(
      note.noteReactions,
      original.noteReactions,
      (item) => item.reaction.id,
    ) &&
    sameItems(
      note.noteThoughts,
      original.noteThoughts,
      (item) => item.thought.id,
    );

  return { original, showComment: !isCopy };
}
