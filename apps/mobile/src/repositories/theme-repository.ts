import { db } from "@/lib/db";
import { themes, ThemeVariant } from "@/lib/db/schema";
import {
  themeBaseInsertSchema,
  themesUpdateSchema,
} from "@/lib/db/zod/schemas/theme/index.schema";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { ValidationException } from "@/lib/exceptions/validation/index.exception";
import { and, asc, desc, eq, isNull, like, or, type SQL } from "drizzle-orm";
import { AuthRepository } from "./auth-repository";
import { BaseRepository } from "./base-repository";

export type GroupedTheme = {
  name: string;
  light?: Theme;
  dark?: Theme;
};

type ThemeSearchOptions = {
  variant?: ThemeVariant;
  active?: boolean;
};

export class ThemeRepository extends BaseRepository {
  public static create(data: ThemeInsert) {
    const user = AuthRepository.getSession();
    const { data: values, success } = themeBaseInsertSchema.safeParse(data);

    if (!success) {
      throw new ValidationException("Erro de validação");
    }

    return db.transaction((tx) => {
      const [created] = this.insert(
        tx,
        { ...values, userId: user.id },
        themeBaseInsertSchema,
        themes,
      );

      if (!created) {
        throw new DatabaseException("Falha ao criar tema");
      }

      return created;
    });
  }

  public static findMany() {
    return this.search("");
  }

  public static search(query = "", options: ThemeSearchOptions = {}) {
    const trimmed = query.trim();
    const conditions: SQL[] = [];

    if (trimmed) conditions.push(like(themes.name, `%${trimmed}%`));
    if (options.variant) conditions.push(eq(themes.variant, options.variant));
    if (typeof options.active === "boolean")
      conditions.push(eq(themes.active, options.active));

    return db.query.themes
      .findMany({
        ...(conditions.length > 0 && { where: and(...conditions) }),
        orderBy: [desc(themes.active), asc(themes.id)],
      })
      .sync();
  }

  public static findOne(themeId: number) {
    const userId = AuthRepository.getSession().id;
    return db.query.themes
      .findFirst({
        where: and(
          eq(themes.id, themeId),
          or(isNull(themes.userId), eq(themes.userId, userId)),
        ),
      })
      .sync();
  }

  public static update(data: ThemeUpdate, themeId: number) {
    const userId = AuthRepository.getSession().id;
    const { data: values, success } = themesUpdateSchema.safeParse(data);

    if (!success) {
      throw new ValidationException("Erro de validação");
    }

    return db.transaction((tx) => {
      const target = tx.query.themes
        .findFirst({
          where: and(
            eq(themes.id, themeId),
            or(isNull(themes.userId), eq(themes.userId, userId)),
          ),
        })
        .sync();

      if (!target) {
        throw new DatabaseException(
          "O tema não foi encontrado ou não pode ser alterado.",
        );
      }

      if (values.active) {
        tx.update(themes)
          .set({ active: false })
          .where(eq(themes.variant, target.variant))
          .run();
      }

      const [updated] = tx
        .update(themes)
        .set(values)
        .where(eq(themes.id, target.id))
        .returning()
        .all();

      if (!updated) {
        throw new DatabaseException(
          "O tema não foi encontrado ou não pode ser alterado.",
        );
      }

      return updated;
    });
  }

  public static delete(themeId: number) {
    const userId = AuthRepository.getSession().id;

    return db
      .delete(themes)
      .where(and(eq(themes.userId, userId), eq(themes.id, themeId)))
      .returning()
      .all();
  }
}
