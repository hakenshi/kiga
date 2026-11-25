import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from "bun:test";
import { eq } from "drizzle-orm";
import { sessions, users } from "../../src/lib/db/schema";
import { queryClient } from "../../src/lib/query-client";
import { ForbiddenException } from "../../src/lib/exceptions/forbidden/index.exception";
import { AuthRepository } from "../../src/repositories/auth-repository";
import { NoteRepository } from "../../src/repositories/note-repository";
import { useAuthStore } from "../../src/stores/auth-store";
import { resetDatabase, testDb } from "../helpers/database";
import { seedUsers } from "../helpers/seed";

beforeEach(() => {
  resetDatabase();
  AuthRepository.user = null;
  useAuthStore.setState({ user: null, isAuthenticated: false, isReady: false });
  queryClient.clear();
});

afterEach(() => {
  mock.restore();
  useAuthStore.getState().logout();
});

describe("sessão persistida e usuário carregado no AuthRepository", () => {
  test("guarda apenas o vínculo com o usuário no banco e compartilha o usuário carregado com a store", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });

    expect(testDb.select().from(sessions).all()).toEqual([{ id: 1, userId: owner.id }]);
    expect(useAuthStore.getState().user).toBe(AuthRepository.getSession());
    expect(AuthRepository.getSession()).not.toHaveProperty("password");
    expect(AuthRepository.getSession()).not.toHaveProperty("pin");
  });

  test("getSession reutiliza o usuário em memória sem consultar o banco", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const readSession = spyOn(testDb.query.sessions, "findFirst");
    const readUser = spyOn(testDb.query.users, "findFirst");
    const user = AuthRepository.getSession();

    for (let index = 0; index < 10; index++) {
      expect(AuthRepository.getSession()).toBe(user);
    }
    expect(readSession).not.toHaveBeenCalled();
    expect(readUser).not.toHaveBeenCalled();
  });

  test("restaura a sessão uma vez na abertura e mantém datas como Date", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    AuthRepository.user = null;
    useAuthStore.setState({ user: null, isAuthenticated: false, isReady: false });
    const readSession = spyOn(testDb.query.sessions, "findFirst");

    useAuthStore.getState().restoreSession();
    useAuthStore.getState().restoreSession();
    expect(readSession).toHaveBeenCalledTimes(1);
    expect(AuthRepository.getSession().id).toBe(owner.id);
    expect(AuthRepository.getSession().birthDate).toBeInstanceOf(Date);
    expect(useAuthStore.getState().user).toBe(AuthRepository.getSession());
    NoteRepository.findAll();
    NoteRepository.findNoteDates();
    expect(readSession).toHaveBeenCalledTimes(1);
  });

  test("uma abertura sem sessão permanece desautenticada e também não repete a consulta", () => {
    const readSession = spyOn(testDb.query.sessions, "findFirst");
    useAuthStore.getState().restoreSession();
    useAuthStore.getState().restoreSession();
    expect(readSession).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState()).toMatchObject({ user: null, isAuthenticated: false, isReady: true });
    expect(() => AuthRepository.getSession()).toThrow(ForbiddenException);
  });

  test("trocar de conta substitui o vínculo e limpa o cache anterior", () => {
    const { owner, other } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    queryClient.setQueryData(["privado"], [{ content: "Conta anterior" }]);
    useAuthStore.getState().setUser({ user: other, isAuthenticated: true });
    expect(testDb.select().from(sessions).all()).toEqual([{ id: 1, userId: other.id }]);
    expect(AuthRepository.getSession().id).toBe(other.id);
    expect(queryClient.getQueryCache().getAll()).toEqual([]);
  });

  test("logout remove a sessão do banco, da classe e da store", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    queryClient.setQueryData(["privado"], [{ content: "Não manter" }]);
    useAuthStore.getState().logout();
    expect(testDb.select().from(sessions).all()).toEqual([]);
    expect(AuthRepository.user).toBeNull();
    expect(useAuthStore.getState()).toMatchObject({ user: null, isAuthenticated: false });
    expect(queryClient.getQueryCache().getAll()).toEqual([]);
    expect(() => AuthRepository.getSession()).toThrow(ForbiddenException);
  });

  test("o banco impede uma segunda sessão e referências a usuários inexistentes", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    expect(() => testDb.insert(sessions).values({ id: 2, userId: owner.id }).run()).toThrow();
    expect(() => AuthRepository.setSession({ ...owner, id: 9999 })).toThrow();
    expect(AuthRepository.getSession().id).toBe(owner.id);
    expect(testDb.select().from(sessions).all()).toEqual([{ id: 1, userId: owner.id }]);
  });

  test("atualiza o perfil e seu cache sem reler o usuário", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const readSession = spyOn(testDb.query.sessions, "findFirst");
    const readUser = spyOn(testDb.query.users, "findFirst");
    const updated = AuthRepository.updateProfile({ firstName: "Ana" });
    useAuthStore.getState().updateUser(updated);

    expect(AuthRepository.getSession().firstName).toBe("Ana");
    expect(useAuthStore.getState().user).toBe(AuthRepository.getSession());
    expect(testDb.select().from(users).where(eq(users.id, owner.id)).get()?.firstName).toBe("Ana");
    expect(readSession).not.toHaveBeenCalled();
    expect(readUser).not.toHaveBeenCalled();
  });

  test("altera os dados do usuário autenticado sem modificar outra conta ou a sessão", () => {
    const { owner, other } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const sessionBefore = testDb.select().from(sessions).all();
    const profile = {
      firstName: "Ana",
      secondName: "Souza",
      birthDate: new Date(1998, 4, 12),
      gender: "female" as const,
      pronoun: "she_her" as const,
    };

    const updated = AuthRepository.updateProfile(profile);
    useAuthStore.getState().updateUser(updated);

    expect(updated).toMatchObject({ id: owner.id, ...profile });
    expect(testDb.select().from(users).where(eq(users.id, owner.id)).get()).toMatchObject(profile);
    expect(testDb.select().from(users).where(eq(users.id, other.id)).get()).toEqual(other);
    expect(testDb.select().from(sessions).all()).toEqual(sessionBefore);
    expect(useAuthStore.getState().user).toBe(AuthRepository.getSession());
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: true, user: { id: owner.id, ...profile } });
  });

  test("trocar o username preserva a sessão, o acesso às notas e os dados em cache", async () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const note = NoteRepository.create({ content: "Registro da mesma conta" });
    const sessionBefore = testDb.select().from(sessions).all();
    queryClient.setQueryData(["dados-da-conta", owner.id], [note]);

    const updated = AuthRepository.updateProfile({ username: "  novo_username  " });
    useAuthStore.getState().updateUser(updated);

    expect(testDb.select().from(sessions).all()).toEqual(sessionBefore);
    expect(AuthRepository.getSession()).toMatchObject({ id: owner.id, username: "novo_username" });
    expect(useAuthStore.getState()).toMatchObject({
      isAuthenticated: true, user: { id: owner.id, username: "novo_username" },
    });
    expect(useAuthStore.getState().user).toBe(AuthRepository.getSession());
    expect(NoteRepository.findOne(note.id)).toEqual(note);
    expect(queryClient.getQueryData(["dados-da-conta", owner.id])).toEqual([note]);
    expect(await AuthRepository.findByUsername(owner.username)).toBeUndefined();
    expect(await AuthRepository.findByUsername("novo_username")).toMatchObject({ id: owner.id });
  });

  test("restaurar a sessão após trocar o username continua autenticando a mesma conta", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const note = NoteRepository.create({ content: "Nota anterior à alteração" });
    const updated = AuthRepository.updateProfile({ username: "username_atualizado" });
    useAuthStore.getState().updateUser(updated);

    // Simula o fim da memória do processo, sem executar logout nem apagar o banco.
    AuthRepository.user = null;
    useAuthStore.setState({ user: null, isAuthenticated: false, isReady: false });
    useAuthStore.getState().restoreSession();

    expect(testDb.select().from(sessions).all()).toEqual([{ id: 1, userId: owner.id }]);
    expect(useAuthStore.getState()).toMatchObject({
      isAuthenticated: true, user: { id: owner.id, username: "username_atualizado" },
    });
    expect(useAuthStore.getState().user).toBe(AuthRepository.getSession());
    expect(NoteRepository.findOne(note.id)).toEqual(note);
  });

  test("um username já utilizado não modifica o perfil nem invalida a sessão autenticada", () => {
    const { owner, other } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const sessionBefore = testDb.select().from(sessions).all();
    const cachedUser = AuthRepository.getSession();

    expect(() => AuthRepository.updateProfile({
      username: other.username, firstName: "Não deve persistir",
    })).toThrow();

    expect(testDb.select().from(users).where(eq(users.id, owner.id)).get()).toEqual(owner);
    expect(testDb.select().from(users).where(eq(users.id, other.id)).get()).toEqual(other);
    expect(testDb.select().from(sessions).all()).toEqual(sessionBefore);
    expect(AuthRepository.getSession()).toBe(cachedUser);
    expect(useAuthStore.getState()).toMatchObject({
      isAuthenticated: true, user: { id: owner.id, username: owner.username },
    });
  });

  test("um username inválido não altera os dados persistidos nem a sessão", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const cachedUser = AuthRepository.getSession();

    expect(() => AuthRepository.updateProfile({ username: "" })).toThrow();

    expect(testDb.select().from(users).where(eq(users.id, owner.id)).get()).toEqual(owner);
    expect(testDb.select().from(sessions).all()).toEqual([{ id: 1, userId: owner.id }]);
    expect(AuthRepository.getSession()).toBe(cachedUser);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  test("excluir a conta atual apaga sua sessão persistida e invalida o usuário carregado", async () => {
    const { owner, other } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    expect(await AuthRepository.deleteAccount()).toHaveLength(1);
    expect(testDb.select().from(sessions).all()).toEqual([]);
    expect(testDb.select().from(users).all()).toMatchObject([{ id: other.id }]);
    expect(() => AuthRepository.getSession()).toThrow(ForbiddenException);
  });
});
