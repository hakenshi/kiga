import db from "@/lib/db";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { categories, emotions } from "@/lib/db/schema";
import {
  emotionInsertSchema,
  emotionUpdateSchema,
} from "@/lib/db/zod/schemas/emotion/index.schema";
import { and, asc, eq, inArray, isNull, like, or } from "drizzle-orm";
import { BaseRepository } from "./base-repository";
import { AuthRepository } from "./auth-repository";

export class EmotionRepository extends BaseRepository {
  public static create(data: EmotionInsert) {
    const user = AuthRepository.getSession();
    return db.transaction((tx) => {
      const [newEmotion] = this.insert(
        tx,
        { ...data, userId: user.id },
        emotionInsertSchema,
        emotions,
      );

      if (!newEmotion) {
        throw new DatabaseException("Falha ao criar emoção");
      }

      return newEmotion;
    });
  }

  public static findMany() {
    return this.search("");
  }

  public static search(query: string, categoryId?: number) {
    query = query.trim();
    const user = AuthRepository.getSession();
    const nameFilter = query ? like(emotions.name, `%${query}%`) : undefined;
    const categoryFilter =
      categoryId === undefined ? undefined : eq(categories.id, categoryId);
    const results = db.query.categories
      .findMany({
        where: and(
          eq(categories.type, "emotion"),
          or(isNull(categories.userId), eq(categories.userId, user.id)),
          isNull(categories.deletedAt),
          categoryFilter,
        ),
        orderBy: [asc(categories.orderIndex), asc(categories.id)],
        with: {
          emotions: {
            where: and(
              isNull(emotions.deletedAt),
              or(isNull(emotions.userId), eq(emotions.userId, user.id)),
              nameFilter,
            ),
            orderBy: [asc(emotions.orderIndex), asc(emotions.id)],
          },
        },
      })
      .sync();
    if (query === "") return results;
    return results.filter((category) => category.emotions.length > 0);
  }
  public static findUncategorized(query = "") {
    const trimmed = query.trim();
    const user = AuthRepository.getSession();

    return db.query.emotions
      .findMany({
        where: and(
          eq(emotions.userId, user.id),
          isNull(emotions.categoryId),
          isNull(emotions.deletedAt),
          trimmed ? like(emotions.name, `%${trimmed}%`) : undefined,
        ),
        orderBy: [asc(emotions.orderIndex), asc(emotions.id)],
      })
      .sync();
  }

  public static async findById(id: number) {
    const user = AuthRepository.getSession();
    return db.query.emotions.findFirst({
      where: and(
        eq(emotions.id, id),
        isNull(emotions.deletedAt),
        or(isNull(emotions.userId), eq(emotions.userId, user.id)),
      ),
      with: {
        category: true,
      },
    });
  }

  public static update(id: number, data: EmotionUpdate) {
    const user = AuthRepository.getSession();
    const safeData = emotionUpdateSchema.safeParse(data);
    if (!safeData.success) {
      throw safeData.error;
    }

    return db.transaction((tx) => {
      const [updated] = tx
        .update(emotions)
        .set({ ...safeData.data, userId: user.id })
        .where(and(eq(emotions.id, id), eq(emotions.userId, user.id)))
        .returning()
        .all();

      if (!updated) {
        throw new DatabaseException(
          "A emoção não foi encontrada ou não pode ser alterada.",
        );
      }

      return updated;
    });
  }

  public static reorder(ids: number[]) {
    const user = AuthRepository.getSession();
    return db.transaction((tx) => {
      ids.forEach((id, index) => {
        tx.update(emotions)
          .set({ orderIndex: index })
          .where(
            and(
              eq(emotions.id, id),
              or(isNull(emotions.userId), eq(emotions.userId, user.id)),
            ),
          )
          .run();
      });
    });
  }

  public static delete(ids: number[]) {
    const user = AuthRepository.getSession();
    return db
      .update(emotions)
      .set({ deletedAt: new Date() })
      .where(and(inArray(emotions.id, ids), eq(emotions.userId, user.id)))
      .returning()
      .all();
  }
}
