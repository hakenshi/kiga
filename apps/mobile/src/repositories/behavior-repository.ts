import db from "@/lib/db";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { behaviors, categories } from "@/lib/db/schema";
import {
  behaviorInsertSchema,
  behaviorUpdateSchema,
} from "@/lib/db/zod/schemas/behavior/index.schema";
import { and, asc, eq, inArray, isNull, like, or } from "drizzle-orm";
import { BaseRepository } from "./base-repository";
import { AuthRepository } from "./auth-repository";

export class BehaviorRepository extends BaseRepository {
  public static create(data: BehaviorInsert) {
    const user = AuthRepository.getSession();
    return db.transaction((tx) => {
      const [newBehavior] = this.insert(
        tx,
        { ...data, userId: user.id },
        behaviorInsertSchema,
        behaviors,
      );

      if (!newBehavior) {
        throw new DatabaseException("Falha ao criar comportamento");
      }

      return newBehavior;
    });
  }

  public static findMany() {
    return this.search("");
  }

  public static search(query: string, categoryId?: number) {
    query = query.trim();
    const user = AuthRepository.getSession();
    const contentFilter = query
      ? like(behaviors.name, `%${query}%`)
      : undefined;
    const categoryFilter =
      categoryId === undefined ? undefined : eq(categories.id, categoryId);
    const userBehaviors = db.query.categories
      .findMany({
        where: and(
          eq(categories.type, "behavior"),
          eq(categories.userId, user.id),
          isNull(categories.deletedAt),
          categoryFilter,
        ),
        with: {
          behaviors: {
            where: and(
              isNull(behaviors.deletedAt),
              eq(behaviors.userId, user.id),
              contentFilter,
            ),
            orderBy: [asc(behaviors.orderIndex), asc(behaviors.id)],
          },
        },
      })
      .sync();

    const defaults = db.query.categories
      .findMany({
        where: and(
          eq(categories.type, "behavior"),
          isNull(categories.userId),
          isNull(categories.deletedAt),
          categoryFilter,
        ),
        with: {
          behaviors: {
            where: and(
              isNull(behaviors.deletedAt),
              or(isNull(behaviors.userId), eq(behaviors.userId, user.id)),
              contentFilter,
            ),
            orderBy: [asc(behaviors.orderIndex), asc(behaviors.id)],
          },
        },
      })
      .sync();

    const results = [...userBehaviors, ...defaults];
    if (query === "") return results;
    return results.filter((category) => category.behaviors.length > 0);
  }

  public static findUncategorized(query = "") {
    const trimmed = query.trim();
    const user = AuthRepository.getSession();
    return db.query.behaviors
      .findMany({
        where: and(
          eq(behaviors.userId, user.id),
          isNull(behaviors.categoryId),
          isNull(behaviors.deletedAt),
          trimmed ? like(behaviors.name, `%${trimmed}%`) : undefined,
        ),
        orderBy: [asc(behaviors.orderIndex), asc(behaviors.id)],
      })
      .sync();
  }

  public static async findById(id: number) {
    const user = AuthRepository.getSession();
    return db.query.behaviors.findFirst({
      where: and(
        eq(behaviors.id, id),
        isNull(behaviors.deletedAt),
        or(isNull(behaviors.userId), eq(behaviors.userId, user.id)),
      ),
      with: {
        category: true,
      },
    });
  }

  public static update(id: number, data: BehaviorUpdate) {
    const user = AuthRepository.getSession();
    const safeData = behaviorUpdateSchema.safeParse(data);
    if (!safeData.success) {
      throw safeData.error;
    }

    return db.transaction((tx) => {
      const [updated] = tx
        .update(behaviors)
        .set({ ...safeData.data, userId: user.id })
        .where(and(eq(behaviors.id, id), eq(behaviors.userId, user.id)))
        .returning()
        .all();

      if (!updated) {
        throw new DatabaseException(
          "O comportamento não foi encontrado ou não pode ser alterado.",
        );
      }

      return updated;
    });
  }

  public static delete(ids: number[]) {
    const user = AuthRepository.getSession();
    return db
      .update(behaviors)
      .set({ deletedAt: new Date() })
      .where(and(inArray(behaviors.id, ids), eq(behaviors.userId, user.id)))
      .returning()
      .all();
  }
}
