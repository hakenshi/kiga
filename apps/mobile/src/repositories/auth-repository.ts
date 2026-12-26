import db from "@/lib/db";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { NotFoundException } from "@/lib/exceptions/not-found/index.exception";
import { ForbiddenException } from "@/lib/exceptions/forbidden/index.exception";
import {
  profileImages,
  sessions,
  userGenders,
  userPronouns,
  users,
  type Gender,
  type ProfileImageType,
  type Pronoun,
} from "@/lib/db/schema";
import {
  userInsertBaseSchema,
  userUpdateSchema,
  userWithRelationsSchema,
} from "@/lib/db/zod/schemas/auth.schema";
import { userSelectBaseSchema } from "@/lib/db/zod/schemas/rows.schema";
import {
  changePasswordSchema,
  loginSchema,
} from "@kiga/validation/mobile/schemas/auth.schema";
import * as Crypto from "expo-crypto";
import { and, eq } from "drizzle-orm";
import { BaseRepository, type Tx } from "./base-repository";

export class AuthRepository extends BaseRepository {
  private static user: User | null = null;

  public static getSession(): User {
    if (!this.user) throw new ForbiddenException("Não há uma sessão ativa.");
    return this.user;
  }

  public static restoreSession(): User | null {
    const session = db.query.sessions
      .findFirst({
        with: {
          user: {
            columns: { password: false },
            with: { genders: true, profileImages: true, pronouns: true },
          },
        },
      })
      .sync();

    this.user = session?.user ?? null;
    return this.user;
  }

  public static setSession(user: User): User {
    const sessionUser = userWithRelationsSchema.parse(user);
    db.insert(sessions)
      .values({ id: 1, userId: sessionUser.id })
      .onConflictDoUpdate({
        target: sessions.id,
        set: { userId: sessionUser.id },
      })
      .run();
    this.user = sessionUser;
    return sessionUser;
  }

  public static clearSession() {
    db.delete(sessions).run();
    this.user = null;
  }

  public static async login(data: LoginSchema): Promise<User> {
    const credentials = loginSchema.parse(data);
    const user = await this.findByUsername(credentials.username);
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.MD5,
      credentials.password,
    );

    if (!user || hash !== user.password) {
      throw new ForbiddenException("Nome de usuário ou senha incorretos");
    }

    return userWithRelationsSchema.parse(user);
  }

  public static async changePassword(data: ChangePasswordSchema) {
    const user = this.getSession();
    const { currentPassword, password } = changePasswordSchema.parse(data);
    const [currentHash, nextHash] = await Promise.all(
      [currentPassword, password].map((value) =>
        Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.MD5, value),
      ),
    );

    const [updated] = db
      .update(users)
      .set({ password: nextHash })
      .where(and(eq(users.id, user.id), eq(users.password, currentHash)))
      .returning({ id: users.id })
      .all();

    if (!updated) {
      throw new ForbiddenException("A senha atual está incorreta.");
    }
  }

  private static insertGenders(tx: Tx, userId: number, genders: Gender[]) {
    return tx
      .insert(userGenders)
      .values(genders.map((name) => ({ userId, name })))
      .returning()
      .all();
  }

  private static insertPronouns(tx: Tx, userId: number, pronouns: Pronoun[]) {
    return tx
      .insert(userPronouns)
      .values(pronouns.map((name) => ({ userId, name })))
      .returning()
      .all();
  }

  public static register(data: UserInsertBase) {
    return db.transaction((tx) => {
      const [newUser] = this.insert(tx, data, userInsertBaseSchema, users);

      if (!newUser) {
        throw new DatabaseException("Falha ao registrar usuário");
      }

      return {
        ...newUser,
        genders: this.insertGenders(tx, newUser.id, data.gender),
        pronouns: this.insertPronouns(tx, newUser.id, data.pronoun),
      };
    });
  }

  public static async findByUsername(username: string) {
    return db.query.users.findFirst({
      where: eq(users.username, username),
      with: {
        emotions: true,
        genders: true,
        moods: true,
        profileImages: true,
        pronouns: true,
        reactions: true,
        thoughts: true,
      },
    });
  }

  public static async findById(id: number) {
    return db.query.users.findFirst({
      where: eq(users.id, id),
      with: {
        emotions: true,
        genders: true,
        moods: true,
        profileImages: true,
        pronouns: true,
        reactions: true,
        thoughts: true,
      },
    });
  }

  public static updateProfile(data: UserUpdateInput) {
    const user = this.getSession();
    const safeData = userUpdateSchema.safeParse(data);
    if (!safeData.success) {
      throw safeData.error;
    }

    const { avatarUrl, bannerUrl, gender, pronoun, ...userFields } =
      safeData.data;

    return db.transaction((tx) => {
      const updated =
        Object.keys(userFields).length > 0
          ? tx
              .update(users)
              .set(userFields)
              .where(eq(users.id, user.id))
              .returning()
              .get()
          : tx.select().from(users).where(eq(users.id, user.id)).get();

      if (!updated) {
        throw new NotFoundException(
          "Não foi possível atualizar o perfil: usuário não encontrado.",
        );
      }

      if (gender) {
        tx.delete(userGenders).where(eq(userGenders.userId, user.id)).run();
        this.insertGenders(tx, user.id, gender);
      }

      if (pronoun) {
        tx.delete(userPronouns).where(eq(userPronouns.userId, user.id)).run();
        this.insertPronouns(tx, user.id, pronoun);
      }

      const syncMedia = (
        type: ProfileImageType,
        nextUrl: string | undefined,
      ) => {
        if (nextUrl === undefined) return;

        tx.update(profileImages)
          .set({ active: false })
          .where(
            and(
              eq(profileImages.userId, user.id),
              eq(profileImages.type, type),
            ),
          )
          .run();

        if (nextUrl.length === 0) return;

        const existing = tx
          .select({ id: profileImages.id })
          .from(profileImages)
          .where(
            and(
              eq(profileImages.userId, user.id),
              eq(profileImages.type, type),
              eq(profileImages.url, nextUrl),
            ),
          )
          .get();

        if (existing) {
          tx.update(profileImages)
            .set({ active: true })
            .where(eq(profileImages.id, existing.id))
            .run();
          return;
        }

        tx.insert(profileImages)
          .values({ userId: user.id, type, active: true, url: nextUrl })
          .run();
      };

      syncMedia("avatar", avatarUrl);
      syncMedia("banner", bannerUrl);

      const updatedGenders = tx
        .select()
        .from(userGenders)
        .where(eq(userGenders.userId, user.id))
        .all();

      const updatedPronouns = tx
        .select()
        .from(userPronouns)
        .where(eq(userPronouns.userId, user.id))
        .all();

      const updatedProfileImages = tx
        .select()
        .from(profileImages)
        .where(eq(profileImages.userId, user.id))
        .all();

      this.user = {
        ...user,
        ...userSelectBaseSchema.parse(updated),
        genders: updatedGenders,
        pronouns: updatedPronouns,
        profileImages: updatedProfileImages,
      };
      return this.user;
    });
  }

  public static async deleteAccount() {
    const user = this.getSession();
    const deleted = db
      .delete(users)
      .where(eq(users.id, user.id))
      .returning()
      .all();
    this.user = null;
    return deleted;
  }
}
