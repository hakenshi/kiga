import db from "@/lib/db";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { moods } from "@/lib/db/schema";
import {
  moodInsertSchema,
  moodUpdateSchema,
} from "@/lib/db/zod/schemas/mood/index.schema";
import { and, asc, eq, isNull, like, or } from "drizzle-orm";
import { BaseRepository } from "./base-repository";
import { AuthRepository } from "./auth-repository";

export class MoodRepository extends BaseRepository {
  public static create(data: MoodInsert) {
    const user = AuthRepository.getSession();
    return db.transaction((tx) => {
      const [newMood] = this.insert(
        tx,
        { ...data, userId: user.id },
        moodInsertSchema,
        moods,
      );

      if (!newMood) {
        throw new DatabaseException("Falha ao criar humor");
      }

      return newMood;
    });
  }

  public static findMany() {
    return this.search("");
  }

  public static search(query: string) {
    query = query.trim();
    const user = AuthRepository.getSession();
    const nameFilter = query ? like(moods.name, `%${query}%`) : undefined;
    const userMoods = db.query.moods
      .findMany({
        where: and(
          eq(moods.userId, user.id),
          isNull(moods.deletedAt),
          nameFilter,
        ),
        orderBy: [asc(moods.id)],
      })
      .sync();

    const defaultMoods = db.query.moods
      .findMany({
        where: and(isNull(moods.userId), isNull(moods.deletedAt), nameFilter),
        orderBy: [asc(moods.id)],
      })
      .sync();
    return [...userMoods, ...defaultMoods];
  }

  public static async findById(id: number) {
    const user = AuthRepository.getSession();
    return db.query.moods.findFirst({
      where: and(
        eq(moods.id, id),
        isNull(moods.deletedAt),
        or(isNull(moods.userId), eq(moods.userId, user.id)),
      ),
    });
  }

  public static update(id: number, data: MoodUpdate) {
    const user = AuthRepository.getSession();
    const safeData = moodUpdateSchema.safeParse(data);
    if (!safeData.success) {
      throw safeData.error;
    }

    return db.transaction((tx) => {
      const [updated] = tx
        .update(moods)
        .set({ ...safeData.data, userId: user.id })
        .where(and(eq(moods.id, id), eq(moods.userId, user.id)))
        .returning()
        .all();

      if (!updated) {
        throw new DatabaseException(
          "O humor não foi encontrado ou não pode ser alterado.",
        );
      }

      return updated;
    });
  }

  public static async delete(id: number) {
    const user = AuthRepository.getSession();
    return await db
      .update(moods)
      .set({ deletedAt: new Date() })
      .where(and(eq(moods.id, id), eq(moods.userId, user.id)))
      .returning();
  }
}
