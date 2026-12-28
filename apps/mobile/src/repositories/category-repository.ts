import db from "@/lib/db";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import {
  behaviors,
  categories,
  emotions,
  reactions,
} from "@/lib/db/schema";
import {
  categoryInsertSchema,
  categoryUpdateSchema,
} from "@/lib/db/zod/schemas/category/index.schema";
import { and, asc, eq, isNull, like, or } from "drizzle-orm";
import { BaseRepository } from "./base-repository";
import { AuthRepository } from "./auth-repository";

export class CategoryRepository extends BaseRepository {
  public static create(data: CategoryInsert) {
    const user = AuthRepository.getSession();
    return db.transaction((tx) => {
      const [newCategory] = this.insert(
        tx,
        { ...data, userId: user.id },
        categoryInsertSchema,
        categories,
      );

      if (!newCategory) {
        throw new DatabaseException("Falha ao criar categoria");
      }

      return newCategory;
    });
  }

  public static findMany(type?: CategoryType) {
    return this.search("", type);
  }

  public static search(query: string, type?: CategoryType) {
    query = query.trim();
    const user = AuthRepository.getSession();
    const nameFilter = query ? like(categories.name, `%${query}%`) : undefined;
    return db.query.categories
      .findMany({
        where: and(
          or(isNull(categories.userId), eq(categories.userId, user.id)),
          type ? eq(categories.type, type) : undefined,
          isNull(categories.deletedAt),
          nameFilter,
        ),
        orderBy: [asc(categories.orderIndex), asc(categories.id)],
      })
      .sync();
  }

  public static async findById(id: number) {
    const user = AuthRepository.getSession();
    return db.query.categories.findFirst({
      where: and(
        eq(categories.id, id),
        isNull(categories.deletedAt),
        or(isNull(categories.userId), eq(categories.userId, user.id)),
      ),
    });
  }

  public static update(id: number, data: CategoryUpdate) {
    const user = AuthRepository.getSession();
    const safeData = categoryUpdateSchema.safeParse(data);
    if (!safeData.success) {
      throw safeData.error;
    }

    return db.transaction((tx) => {
      const [updated] = tx
        .update(categories)
        .set({ ...safeData.data, userId: user.id })
        .where(and(eq(categories.id, id), eq(categories.userId, user.id)))
        .returning()
        .all();

      if (!updated) {
        throw new DatabaseException(
          "A categoria não foi encontrada ou não pode ser alterada.",
        );
      }

      return updated;
    });
  }

  public static reorder(ids: number[]) {
    const user = AuthRepository.getSession();
    return db.transaction((tx) => {
      ids.forEach((id, index) => {
        tx.update(categories)
          .set({ orderIndex: index })
          .where(
            and(
              eq(categories.id, id),
              or(isNull(categories.userId), eq(categories.userId, user.id)),
            ),
          )
          .run();
      });
    });
  }

  public static delete(id: number) {
    const user = AuthRepository.getSession();
    return db.transaction((tx) => {
      const deleted = tx
        .update(categories)
        .set({ deletedAt: new Date() })
        .where(and(eq(categories.id, id), eq(categories.userId, user.id)))
        .returning()
        .all();

      if (deleted.length === 0) return deleted;

      for (const table of [emotions, reactions, behaviors]) {
        tx.update(table)
          .set({ categoryId: null })
          .where(and(eq(table.categoryId, id), eq(table.userId, user.id)))
          .run();
      }

      return deleted;
    });
  }
}
