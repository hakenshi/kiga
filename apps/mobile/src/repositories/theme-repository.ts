import { db } from "@/lib/db";
import { themes } from "@/lib/db/schema";
import { themeBaseInsertSchema, themesUpdateSchema } from "@/lib/db/zod/schemas/theme/index.schema";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { ValidationException } from "@/lib/exceptions/validation/index.exception";
import { and, asc, eq, isNull, or } from "drizzle-orm";
import { AuthRepository } from "./auth-repository";
import { BaseRepository } from "./base-repository";

export type GroupedTheme = {
  name: string;
  light?: Theme;
  dark?: Theme;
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

  public static findMany(): GroupedTheme[] {
    const user = AuthRepository.getSession();
    const rows = db.query.themes.findMany({
      where: or(isNull(themes.userId), eq(themes.userId, user.id)),
      orderBy: [asc(themes.id)],
    }).sync();

    const grouped = new Map<string, GroupedTheme>();
    for (const row of rows) {
      let group = grouped.get(row.name);
      if (!group) {
        group = { name: row.name };
        grouped.set(row.name, group);
      }
      group[row.variant] = row;
    }

    return Array.from(grouped.values());
  }

  public static findOne(themeId: number) {
    const userId = AuthRepository.getSession().id;
    return db.query.themes.findFirst({
      where: and(
        eq(themes.id, themeId),
        or(isNull(themes.userId), eq(themes.userId, userId)),
      ),
    }).sync();
  }

  public static update(data: ThemeUpdate, themeId: number) {
    const userId = AuthRepository.getSession().id;
    const { data: values, success } = themesUpdateSchema.safeParse(data);

    if (!success) {
      throw new ValidationException("Erro de validação");
    }

    const [updated] = db
      .update(themes)
      .set({ ...values, userId })
      .where(and(eq(themes.userId, userId), eq(themes.id, themeId)))
      .returning()
      .all();

    if (!updated) {
      throw new DatabaseException("O tema não foi encontrado ou não pode ser alterado.");
    }

    return updated;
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
