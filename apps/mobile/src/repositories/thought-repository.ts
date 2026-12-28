import db from "@/lib/db";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { thoughts } from "@/lib/db/schema";
import {
  thoughtInsertSchema,
  thoughtUpdateSchema,
} from "@/lib/db/zod/schemas/thought/index.schema";
import { and, asc, eq, inArray, isNull, like, or } from "drizzle-orm";
import { BaseRepository } from "./base-repository";
import { AuthRepository } from "./auth-repository";

export class ThoughtRepository extends BaseRepository {
  public static create(data: ThoughtInsert) {
    const user = AuthRepository.getSession();
    return db.transaction((tx) => {
      const [newThought] = this.insert(
        tx,
        { ...data, userId: user.id },
        thoughtInsertSchema,
        thoughts,
      );

      if (!newThought) {
        throw new DatabaseException("Falha ao criar pensamento");
      }

      return newThought;
    });
  }

  public static findMany() {
    return this.search("");
  }

  public static search(query: string) {
    query = query.trim();
    const user = AuthRepository.getSession();
    const nameFilter = query ? like(thoughts.name, `%${query}%`) : undefined;
    return db.query.thoughts
      .findMany({
        where: and(
          or(isNull(thoughts.userId), eq(thoughts.userId, user.id)),
          isNull(thoughts.deletedAt),
          nameFilter,
        ),
        orderBy: [asc(thoughts.orderIndex), asc(thoughts.id)],
      })
      .sync();
  }

  public static async findById(id: number) {
    const user = AuthRepository.getSession();
    return db.query.thoughts.findFirst({
      where: and(
        eq(thoughts.id, id),
        isNull(thoughts.deletedAt),
        or(isNull(thoughts.userId), eq(thoughts.userId, user.id)),
      ),
    });
  }

  public static update(id: number, data: ThoughtUpdate) {
    const user = AuthRepository.getSession();
    const safeData = thoughtUpdateSchema.safeParse(data);
    if (!safeData.success) {
      throw safeData.error;
    }

    return db.transaction((tx) => {
      const [updated] = tx
        .update(thoughts)
        .set({ ...safeData.data, userId: user.id })
        .where(and(eq(thoughts.id, id), eq(thoughts.userId, user.id)))
        .returning()
        .all();

      if (!updated) {
        throw new DatabaseException(
          "O pensamento não foi encontrado ou não pode ser alterado.",
        );
      }

      return updated;
    });
  }

  public static reorder(ids: number[]) {
    const user = AuthRepository.getSession();
    return db.transaction((tx) => {
      ids.forEach((id, index) => {
        tx.update(thoughts)
          .set({ orderIndex: index })
          .where(
            and(
              eq(thoughts.id, id),
              or(isNull(thoughts.userId), eq(thoughts.userId, user.id)),
            ),
          )
          .run();
      });
    });
  }

  public static delete(ids: number[]) {
    const user = AuthRepository.getSession();
    return db
      .update(thoughts)
      .set({ deletedAt: new Date() })
      .where(and(inArray(thoughts.id, ids), eq(thoughts.userId, user.id)))
      .returning()
      .all();
  }
}
