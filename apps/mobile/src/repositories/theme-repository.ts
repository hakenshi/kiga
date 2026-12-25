import { db } from "@/lib/db";
import { sessions, themes, ThemeVariant, users } from "@/lib/db/schema";
import {
  themeBaseInsertSchema,
  themesUpdateSchema,
} from "@/lib/db/zod/schemas/theme/index.schema";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { NotFoundException } from "@/lib/exceptions/not-found/index.exception";
import { ValidationException } from "@/lib/exceptions/validation/index.exception";
import { and, asc, desc, eq, isNull, like, or } from "drizzle-orm";
import { AuthRepository } from "./auth-repository";
import { BaseRepository } from "./base-repository";

export type GroupedTheme = {
  name: string;
  light?: Theme;
  dark?: Theme;
};

type ThemeSearchOptions = {
  variant?: ThemeVariant;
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

  // O tema em uso vem primeiro. Sem sessão, só os temas padrão aparecem.
  public static search(query = "", options: ThemeSearchOptions = {}) {
    const trimmed = query.trim();
    const chosen = db
      .select({ id: users.id, light: users.lightTheme, dark: users.darkTheme })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .get();
    const active = options.variant && chosen?.[options.variant];

    return db.query.themes
      .findMany({
        where: and(
          chosen
            ? or(isNull(themes.userId), eq(themes.userId, chosen.id))
            : isNull(themes.userId),
          trimmed ? like(themes.name, `%${trimmed}%`) : undefined,
          options.variant ? eq(themes.variant, options.variant) : undefined,
        ),
        orderBy: [
          ...(active ? [desc(eq(themes.id, active))] : []),
          asc(themes.id),
        ],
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

  public static activate(themeId: number) {
    const userId = AuthRepository.getSession().id;
    const theme = this.findOne(themeId);

    if (!theme) {
      throw new NotFoundException("O tema não foi encontrado.");
    }

    db.update(users)
      .set(
        theme.variant === "light"
          ? { lightTheme: theme.id }
          : { darkTheme: theme.id },
      )
      .where(eq(users.id, userId))
      .run();

    return theme;
  }

  public static update(data: ThemeUpdate, themeId: number) {
    const userId = AuthRepository.getSession().id;
    const { data: values, success } = themesUpdateSchema.safeParse(data);

    if (!success) {
      throw new ValidationException("Erro de validação");
    }

    return db.transaction((tx) => {
      const [updated] = tx
        .update(themes)
        .set({ ...values, userId })
        .where(and(eq(themes.id, themeId), eq(themes.userId, userId)))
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
