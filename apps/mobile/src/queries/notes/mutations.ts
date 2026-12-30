import { mutationOptions } from "@tanstack/react-query";
import { z } from "zod";
import {
  noteInsertSchema,
  noteUpdateSchema,
} from "@/lib/db/zod/schemas/note/index.schema";
import { ForbiddenException } from "@/lib/exceptions/forbidden/index.exception";
import { ValidationException } from "@/lib/exceptions/validation/index.exception";
import { AuthRepository } from "@/repositories/auth-repository";
import { NoteRepository } from "@/repositories/note-repository";
import { useEditNoteCacheStore } from "@/stores/edit-note-cache-store";
import { useNewNoteCacheStore } from "@/stores/new-note-cache-store";
import { useReplyNoteCacheStore } from "@/stores/reply-note-cache-store";
import { useRepostNoteCacheStore } from "@/stores/repost-note-cache-store";
import { useToastStore } from "@/stores/toast-store";
import { noteKeys } from "./keys";

const noteIdSchema = z.coerce
  .number()
  .int()
  .positive("Informe a nota que está sendo respondida.");
const repostNoteIdSchema = z.coerce
  .number()
  .int()
  .positive("Informe a nota que está sendo revisitada.");

const UNDO_DURATION_MS = 4500;

export const noteMutations = {
  create: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (data: NoteInsert) => NoteRepository.create(data),
      onSuccess: (_note, _data, _result, { client }) =>
        client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
    });
  },
  update: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async ({
        noteId,
        data,
      }: {
        noteId: number;
        data: NoteUpdate;
      }) => NoteRepository.update(noteId, data),
      onSuccess: (_note, _data, _result, { client }) =>
        client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
    });
  },
  createDraft: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async () => {
        const draft = useNewNoteCacheStore.getState();
        if (!draft.revalidate())
          throw new ValidationException("O rascunho não está mais disponível.");
        const data = noteInsertSchema.parse({
          ...draft.note,
          noteType: "note",
        });
        return NoteRepository.create(data);
      },
      onSuccess: (_note, _data, _result, { client }) => {
        useNewNoteCacheStore.getState().clear();
        return client.invalidateQueries({ queryKey: noteKeys.all(userId) });
      },
    });
  },
  updateDraft: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async () => {
        const draft = useEditNoteCacheStore.getState();
        if (!draft.revalidate())
          throw new ValidationException("O rascunho não está mais disponível.");
        const data = noteUpdateSchema.parse(draft.note);
        if (draft.noteId === null)
          throw new ValidationException(
            "Informe a nota que está sendo editada.",
          );
        return NoteRepository.update(draft.noteId, data);
      },
      onSuccess: (_note, _data, _result, { client }) => {
        useEditNoteCacheStore.getState().clear();
        return client.invalidateQueries({ queryKey: noteKeys.all(userId) });
      },
    });
  },
  replyDraft: (noteId: string) => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async () => {
        const id = noteIdSchema.parse(noteId);
        const draft = useReplyNoteCacheStore.getState();
        if (!draft.revalidate())
          throw new ValidationException("O rascunho não está mais disponível.");
        const data = noteInsertSchema.parse({
          ...draft.note,
          noteType: "reply",
        });
        return NoteRepository.reply(id, data);
      },
      onSuccess: (_note, _data, _result, { client }) => {
        useReplyNoteCacheStore.getState().clear();
        return client.invalidateQueries({ queryKey: noteKeys.all(userId) });
      },
    });
  },
  repostDraft: (noteId: string) => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async () => {
        const id = repostNoteIdSchema.parse(noteId);
        const draft = useRepostNoteCacheStore.getState();
        if (!draft.revalidate())
          throw new ValidationException("O rascunho não está mais disponível.");
        const data = noteInsertSchema.parse({
          ...draft.note,
          noteType: "repost",
        });
        return NoteRepository.repost(id, data);
      },
      onSuccess: (_note, _data, _result, { client }) => {
        useRepostNoteCacheStore.getState().clear();
        return client.invalidateQueries({ queryKey: noteKeys.all(userId) });
      },
    });
  },
  revisit: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (note: NoteReply) => {
        return NoteRepository.repost(note.id, {
          content: note.content,
          behaviorReport: note.behaviorReport,
          moodId: note.moodId,
          noteBehaviors: note.noteBehaviors.map(({ behavior }) => behavior.id),
          noteEmotions: note.noteEmotions.map(({ emotion }) => emotion.id),
          noteImages: note.noteImages.map(({ imageUrl }) => imageUrl),
          noteReactions: note.noteReactions.map(({ reaction }) => reaction.id),
          noteThoughts: note.noteThoughts.map(({ thought }) => thought.id),
        });
      },
      onSuccess: (_note, _data, _result, { client }) => {
        useToastStore.getState().showInfo("Nota revisitada.");
        return client.invalidateQueries({ queryKey: noteKeys.all(userId) });
      },
    });
  },
  delete: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (noteIds: number[]) => {
        if (AuthRepository.getSession().id !== userId) {
          throw new ForbiddenException("A sessão não está mais disponível.");
        }
        return NoteRepository.delete(noteIds);
      },
      onSuccess: (deleted, _noteIds, _result, { client }) => {
        if (deleted.length === 0) return;
        const deletedIds = deleted.map(({ id }) => id);
        const message =
          deleted.length === 1
            ? "Nota excluída."
            : `${deleted.length} notas excluídas.`;
        useToastStore.getState().showAction(
          message,
          "Desfazer",
          () => {
            void client
              .getMutationCache()
              .build(client, noteMutations.restore(userId))
              .execute(deletedIds)
              .catch(() => {}); // O MutationCache já apresenta o erro.
          },
          UNDO_DURATION_MS,
        );
        setTimeout(() => {
          void client
            .getMutationCache()
            .build(client, noteMutations.purge(userId))
            .execute(deletedIds)
            .catch(() => {}); // O MutationCache já apresenta o erro.
        }, UNDO_DURATION_MS);
        return client.invalidateQueries({ queryKey: noteKeys.all(userId) });
      },
    });
  },
  // Não depende da sessão: o prazo pode vencer depois de sair da conta.
  purge: (userId: number) =>
    mutationOptions({
      mutationFn: async (noteIds: number[]) =>
        NoteRepository.purgeDeleted(noteIds),
      onSuccess: (purged, _noteIds, _result, { client }) => {
        if (purged.length > 0)
          return client.invalidateQueries({ queryKey: noteKeys.all(userId) });
      },
    }),
  restore: (userId = AuthRepository.getSession().id) => {
    return mutationOptions({
      mutationFn: async (noteIds: number[]) => {
        if (AuthRepository.getSession().id !== userId) {
          throw new ForbiddenException("A sessão não está mais disponível.");
        }
        return NoteRepository.restore(noteIds);
      },
      onSuccess: (restored, _noteIds, _result, { client }) => {
        if (restored.length > 0)
          return client.invalidateQueries({ queryKey: noteKeys.all(userId) });
      },
    });
  },
};
