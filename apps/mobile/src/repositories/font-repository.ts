import { db } from "@/lib/db";
import { fonts } from "@/lib/db/schema";
import {
  fontBaseInsertSchema,
  fontsUpdateSchema,
} from "@/lib/db/zod/schemas/font/index.schema";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { ValidationException } from "@/lib/exceptions/validation/index.exception";
import { and, asc, eq, isNull, or } from "drizzle-orm";
import { AuthRepository } from "./auth-repository";
import { BaseRepository } from "./base-repository";

export class FontRepository extends BaseRepository {
  public static create(data: FontInsert) {
    const user = AuthRepository.getSession();
    const { data: values, success } = fontBaseInsertSchema.safeParse(data);

    if (!success) {
      throw new ValidationException("Erro de validação");
    }

    return db.transaction((tx) => {
      const [created] = this.insert(
        tx,
        { ...values, userId: user.id },
        fontBaseInsertSchema,
        fonts,
      );

      if (!created) {
        throw new DatabaseException("Falha ao criar fonte");
      }

      return created;
    });
  }

  public static findMany() {
    const user = AuthRepository.getSession();
    return db.query.fonts
      .findMany({
        where: or(isNull(fonts.userId), eq(fonts.userId, user.id)),
        orderBy: [asc(fonts.id)],
      })
      .sync();
  }

  public static findOne(fontId: number) {
    const userId = AuthRepository.getSession().id;
    return db.query.fonts
      .findFirst({
        where: and(
          eq(fonts.id, fontId),
          or(isNull(fonts.userId), eq(fonts.userId, userId)),
        ),
      })
      .sync();
  }

  public static update(data: FontUpdate, fontId: number) {
    const userId = AuthRepository.getSession().id;
    const { data: values, success } = fontsUpdateSchema.safeParse(data);

    if (!success) {
      throw new ValidationException("Erro de validação");
    }

    const [updated] = db
      .update(fonts)
      .set({ ...values, userId })
      .where(and(eq(fonts.userId, userId), eq(fonts.id, fontId)))
      .returning()
      .all();

    if (!updated) {
      throw new DatabaseException(
        "A fonte não foi encontrada ou não pode ser alterada.",
      );
    }

    return updated;
  }

  public static delete(fontId: number) {
    const userId = AuthRepository.getSession().id;

    return db
      .delete(fonts)
      .where(and(eq(fonts.userId, userId), eq(fonts.id, fontId)))
      .returning()
      .all();
  }
}
