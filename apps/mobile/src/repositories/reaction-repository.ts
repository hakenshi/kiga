import db from "@/lib/db";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { categories, reactions } from "@/lib/db/schema";
import {
  reactionInsertSchema,
  reactionUpdateSchema,
} from "@/lib/db/zod/schemas/reaction/index.schema";
import { and, asc, eq, inArray, isNull, like, or } from "drizzle-orm";
import { BaseRepository } from "./base-repository";
import { AuthRepository } from "./auth-repository";

export class ReactionRepository extends BaseRepository {
  public static create(data: ReactionInsert) {
    const user = AuthRepository.getSession();
    return db.transaction((tx) => {
      const [newReaction] = this.insert(
        tx,
        { ...data, userId: user.id },
        reactionInsertSchema,
        reactions,
      );

      if (!newReaction) {
        throw new DatabaseException("Falha ao criar reação");
      }

      return newReaction;
    });
  }

  public static findMany() {
    return this.search("");
  }

  public static search(query: string, categoryId?: number) {
    query = query.trim();
    const user = AuthRepository.getSession();
    const nameFilter = query ? like(reactions.name, `%${query}%`) : undefined;
    const categoryFilter =
      categoryId === undefined ? undefined : eq(categories.id, categoryId);
    const userReactions = db.query.categories
      .findMany({
        where: and(
          eq(categories.type, "reaction"),
          eq(categories.userId, user.id),
          isNull(categories.deletedAt),
          categoryFilter,
        ),
        with: {
          reactions: {
            where: and(
              isNull(reactions.deletedAt),
              eq(reactions.userId, user.id),
              nameFilter,
            ),
            orderBy: [asc(reactions.orderIndex), asc(reactions.id)],
          },
        },
      })
      .sync();

    const defaults = db.query.categories
      .findMany({
        where: and(
          eq(categories.type, "reaction"),
          isNull(categories.userId),
          isNull(categories.deletedAt),
          categoryFilter,
        ),
        with: {
          reactions: {
            where: and(
              isNull(reactions.deletedAt),
              or(isNull(reactions.userId), eq(reactions.userId, user.id)),
              nameFilter,
            ),
            orderBy: [asc(reactions.orderIndex), asc(reactions.id)],
          },
        },
      })
      .sync();
    const results = [...userReactions, ...defaults];
    if (query === "") return results;
    return results.filter((category) => category.reactions.length > 0);
  }

  public static findUncategorized(query = "") {
    const trimmed = query.trim();
    const user = AuthRepository.getSession();
    return db.query.reactions
      .findMany({
        where: and(
          eq(reactions.userId, user.id),
          isNull(reactions.categoryId),
          isNull(reactions.deletedAt),
          trimmed ? like(reactions.name, `%${trimmed}%`) : undefined,
        ),
        orderBy: [asc(reactions.orderIndex), asc(reactions.id)],
      })
      .sync();
  }

  public static async findById(id: number) {
    const user = AuthRepository.getSession();
    return db.query.reactions.findFirst({
      where: and(
        eq(reactions.id, id),
        isNull(reactions.deletedAt),
        or(isNull(reactions.userId), eq(reactions.userId, user.id)),
      ),
      with: {
        category: true,
      },
    });
  }

  public static update(id: number, data: ReactionUpdate) {
    const user = AuthRepository.getSession();
    const safeData = reactionUpdateSchema.safeParse(data);
    if (!safeData.success) {
      throw safeData.error;
    }

    return db.transaction((tx) => {
      const [updated] = tx
        .update(reactions)
        .set({ ...safeData.data, userId: user.id })
        .where(and(eq(reactions.id, id), eq(reactions.userId, user.id)))
        .returning()
        .all();

      if (!updated) {
        throw new DatabaseException(
          "A reação não foi encontrada ou não pode ser alterada.",
        );
      }

      return updated;
    });
  }

  public static delete(ids: number[]) {
    const user = AuthRepository.getSession();
    return db
      .update(reactions)
      .set({ deletedAt: new Date() })
      .where(and(inArray(reactions.id, ids), eq(reactions.userId, user.id)))
      .returning()
      .all();
  }
}
