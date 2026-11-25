import db from "@/lib/db";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { NotFoundException } from "@/lib/exceptions/not-found/index.exception";
import { ForbiddenException } from "@/lib/exceptions/forbidden/index.exception";
import { sessions, users } from "@/lib/db/schema";
import {
  loginSchema,
  userInsertBaseSchema,
  userUpdateSchema,
  userWithRelationsSchema,
} from "@/lib/db/zod/schemas/auth.schema";
import { userSelectBaseSchema } from "@/lib/db/zod/schemas/rows.schema";
import * as Crypto from "expo-crypto";
import { eq } from "drizzle-orm";
import { BaseRepository } from "./base-repository";

export class AuthRepository extends BaseRepository {
  public static user: User | null = null;

  public static getSession(): User {
    if (!this.user) throw new ForbiddenException("Não há uma sessão ativa.");
    return this.user;
  }

  public static restoreSession(): User | null {
    const session = db.query.sessions.findFirst({
      with: {
        user: {
          columns: { password: false, pin: false },
          with: { profileImages: true },
        },
      },
    }).sync();

    this.user = session?.user ?? null;
    return this.user;
  }

  public static setSession(user: User) {
    const sessionUser = userWithRelationsSchema.parse(user);
    db.insert(sessions)
      .values({ id: 1, userId: sessionUser.id })
      .onConflictDoUpdate({ target: sessions.id, set: { userId: sessionUser.id } })
      .run();
    this.user = sessionUser;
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
      credentials.password
    );

    if (!user || hash !== user.password) {
      throw new ForbiddenException("Nome de usuário ou senha incorretos");
    }

    return userWithRelationsSchema.parse(user);
  }

  public static register(data: UserInsertBase) {
    return db.transaction((tx) => {
      const [newUser] = this.insert(tx, data, userInsertBaseSchema, users);

      if (!newUser) {
        throw new DatabaseException("Falha ao registrar usuário");
      }

      return newUser;
    });
  }

  public static async findByUsername(username: string) {
    return db.query.users.findFirst({
      where: eq(users.username, username),
      with: {
        emotions: true,
        moods: true,
        profileImages: true,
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
        moods: true,
        profileImages: true,
        reactions: true,
        thoughts: true,
      },
    });
  }

  public static updateProfile(data: UserUpdate) {
    const user = this.getSession();
    const safeData = userUpdateSchema.safeParse(data);
    if (!safeData.success) {
      throw safeData.error;
    }

    return db.transaction((tx) => {
      const [updated] = tx
        .update(users)
        .set(safeData.data)
        .where(eq(users.id, user.id))
        .returning()
        .all();

      if (!updated) {
        throw new NotFoundException("Não foi possível atualizar o perfil: usuário não encontrado.");
      }

      this.user = { ...user, ...userSelectBaseSchema.parse(updated) };
      return this.user;
    });
  }

  public static async deleteAccount() {
    const user = this.getSession();
    const deleted = db.delete(users).where(eq(users.id, user.id)).returning().all();
    this.user = null;
    return deleted;
  }
}
