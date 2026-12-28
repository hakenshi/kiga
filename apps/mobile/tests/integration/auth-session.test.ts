import {
  afterEach,
  beforeEach,
  describe,
  expect,
  mock,
  spyOn,
  test,
} from "bun:test";
import { MutationObserver } from "@tanstack/react-query";
import { eq } from "drizzle-orm";
import { saltAndHash } from "../../src/lib/crypto";
import { notes, sessions, users } from "../../src/lib/db/schema";
import { createQueryClient, queryClient } from "../../src/lib/query-client";
import { ForbiddenException } from "../../src/lib/exceptions/forbidden/index.exception";
import { authMutations } from "../../src/queries/auth/mutations";
import { AuthRepository } from "../../src/repositories/auth-repository";
import { NoteRepository } from "../../src/repositories/note-repository";
import {
  selectGenders,
  selectPronouns,
  useAuthStore,
} from "../../src/stores/auth-store";
import { useNewNoteCacheStore } from "../../src/stores/new-note-cache-store";
import { useNewThemeCacheStore } from "../../src/stores/new-theme-cache-store";
import { useRegisterStore } from "../../src/stores/register-store";
import { useToastStore } from "../../src/stores/toast-store";
import { resetDatabase, testDb } from "../helpers/database";
import { seedUsers } from "../helpers/seed";

beforeEach(() => {
  resetDatabase();
  AuthRepository.clearSession();
  useAuthStore.setState({ user: null, isAuthenticated: false, isReady: false });
  queryClient.clear();
});

afterEach(() => {
  mock.restore();
  useAuthStore.getState().logout();
  useRegisterStore.getState().reset();
  useToastStore.getState().dismiss();
});

describe("sessão persistida e usuário carregado no AuthRepository", () => {
  test("guarda apenas o vínculo com o usuário no banco e compartilha o usuário carregado com a store", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });

    expect(testDb.select().from(sessions).all()).toEqual([
      { id: 1, userId: owner.id },
    ]);
    expect(useAuthStore.getState().user).toBe(AuthRepository.getSession());
    expect(AuthRepository.getSession()).not.toHaveProperty("password");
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
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isReady: false,
    });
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
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      isAuthenticated: false,
      isReady: true,
    });
    expect(() => AuthRepository.getSession()).toThrow(ForbiddenException);
  });

  test("trocar de conta substitui o vínculo e limpa o cache anterior", () => {
    const { owner, other } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    queryClient.setQueryData(["privado"], [{ content: "Conta anterior" }]);
    useAuthStore.getState().setUser({ user: other, isAuthenticated: true });
    expect(testDb.select().from(sessions).all()).toEqual([
      { id: 1, userId: other.id },
    ]);
    expect(AuthRepository.getSession().id).toBe(other.id);
    expect(queryClient.getQueryCache().getAll()).toEqual([]);
  });

  test("logout remove a sessão do banco, da classe e da store", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    queryClient.setQueryData(["privado"], [{ content: "Não manter" }]);
    useAuthStore.getState().logout();
    expect(testDb.select().from(sessions).all()).toEqual([]);
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      isAuthenticated: false,
    });
    expect(queryClient.getQueryCache().getAll()).toEqual([]);
    expect(() => AuthRepository.getSession()).toThrow(ForbiddenException);
  });

  test("o banco impede uma segunda sessão e referências a usuários inexistentes", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    expect(() =>
      testDb.insert(sessions).values({ id: 2, userId: owner.id }).run(),
    ).toThrow();
    expect(() => AuthRepository.setSession({ ...owner, id: 9999 })).toThrow();
    expect(AuthRepository.getSession().id).toBe(owner.id);
    expect(testDb.select().from(sessions).all()).toEqual([
      { id: 1, userId: owner.id },
    ]);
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
    expect(
      testDb.select().from(users).where(eq(users.id, owner.id)).get()
        ?.firstName,
    ).toBe("Ana");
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
    };

    const updated = AuthRepository.updateProfile({
      ...profile,
      gender: ["female", "non_binary"],
      pronoun: ["she_her", "they_them"],
    });
    useAuthStore.getState().updateUser(updated);

    expect(updated).toMatchObject({ id: owner.id, ...profile });
    expect(selectGenders(useAuthStore.getState())).toEqual([
      "female",
      "non_binary",
    ]);
    expect(selectPronouns(useAuthStore.getState())).toEqual([
      "she_her",
      "they_them",
    ]);
    expect(
      testDb.select().from(users).where(eq(users.id, owner.id)).get(),
    ).toMatchObject(profile);
    expect(
      testDb.select().from(users).where(eq(users.id, other.id)).get(),
    ).toEqual(other);
    expect(testDb.select().from(sessions).all()).toEqual(sessionBefore);
    expect(useAuthStore.getState().user).toBe(AuthRepository.getSession());
    expect(useAuthStore.getState()).toMatchObject({
      isAuthenticated: true,
      user: { id: owner.id, ...profile },
    });
  });

  test("trocar o username preserva a sessão, o acesso às notas e os dados em cache", async () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const note = NoteRepository.create({ content: "Registro da mesma conta" });
    const sessionBefore = testDb.select().from(sessions).all();
    queryClient.setQueryData(["dados-da-conta", owner.id], [note]);

    const updated = AuthRepository.updateProfile({
      username: "  novo_username  ",
    });
    useAuthStore.getState().updateUser(updated);

    expect(testDb.select().from(sessions).all()).toEqual(sessionBefore);
    expect(AuthRepository.getSession()).toMatchObject({
      id: owner.id,
      username: "novo_username",
    });
    expect(useAuthStore.getState()).toMatchObject({
      isAuthenticated: true,
      user: { id: owner.id, username: "novo_username" },
    });
    expect(useAuthStore.getState().user).toBe(AuthRepository.getSession());
    expect(NoteRepository.findOne(note.id)).toEqual(note);
    expect(queryClient.getQueryData(["dados-da-conta", owner.id])).toEqual([
      note,
    ]);
    expect(await AuthRepository.findByUsername(owner.username)).toBeUndefined();
    expect(await AuthRepository.findByUsername("novo_username")).toMatchObject({
      id: owner.id,
    });
  });

  test("restaurar a sessão após trocar o username continua autenticando a mesma conta", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const note = NoteRepository.create({
      content: "Nota anterior à alteração",
    });
    const updated = AuthRepository.updateProfile({
      username: "username_atualizado",
    });
    useAuthStore.getState().updateUser(updated);

    // Simula o fim da memória do processo na store, sem executar logout nem apagar o banco.
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isReady: false,
    });
    useAuthStore.getState().restoreSession();

    expect(testDb.select().from(sessions).all()).toEqual([
      { id: 1, userId: owner.id },
    ]);
    expect(useAuthStore.getState()).toMatchObject({
      isAuthenticated: true,
      user: { id: owner.id, username: "username_atualizado" },
    });
    expect(useAuthStore.getState().user).toBe(AuthRepository.getSession());
    expect(NoteRepository.findOne(note.id)).toEqual(note);
  });

  test("um username já utilizado não modifica o perfil nem invalida a sessão autenticada", () => {
    const { owner, other } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const sessionBefore = testDb.select().from(sessions).all();
    const cachedUser = AuthRepository.getSession();

    expect(() =>
      AuthRepository.updateProfile({
        username: other.username,
        firstName: "Não deve persistir",
      }),
    ).toThrow();

    expect(
      testDb.select().from(users).where(eq(users.id, owner.id)).get(),
    ).toEqual(owner);
    expect(
      testDb.select().from(users).where(eq(users.id, other.id)).get(),
    ).toEqual(other);
    expect(testDb.select().from(sessions).all()).toEqual(sessionBefore);
    expect(AuthRepository.getSession()).toBe(cachedUser);
    expect(useAuthStore.getState()).toMatchObject({
      isAuthenticated: true,
      user: { id: owner.id, username: owner.username },
    });
  });

  test("um username inválido não altera os dados persistidos nem a sessão", () => {
    const { owner } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const cachedUser = AuthRepository.getSession();

    expect(() => AuthRepository.updateProfile({ username: "" })).toThrow();

    expect(
      testDb.select().from(users).where(eq(users.id, owner.id)).get(),
    ).toEqual(owner);
    expect(testDb.select().from(sessions).all()).toEqual([
      { id: 1, userId: owner.id },
    ]);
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

  test("excluir a conta encerra a sessão, limpa os rascunhos e preserva a outra conta", async () => {
    const { owner, other } = seedUsers();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    NoteRepository.create({ noteType: "note", content: "Apagar" });
    queryClient.setQueryData(["notes", owner.id], []);
    useNewNoteCacheStore.getState().update({ content: "Rascunho" });
    useNewThemeCacheStore.getState().setName("Rascunho");

    await new MutationObserver(
      queryClient,
      authMutations.deleteAccount(),
    ).mutate();

    expect(testDb.select().from(users).all()).toEqual([other]);
    expect(testDb.select().from(notes).all()).toEqual([]);
    expect(testDb.select().from(sessions).all()).toEqual([]);
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      isAuthenticated: false,
    });
    expect(queryClient.getQueryCache().getAll()).toEqual([]);
    expect(useNewNoteCacheStore.getState().note.content).toBe("");
    expect(useNewThemeCacheStore.getState().name).toBe("");
  });

  test("trocar a senha exige a atual e o próximo login só aceita a nova", async () => {
    const client = createQueryClient();
    const { owner, other } = seedUsers();
    testDb
      .update(users)
      .set({ password: await saltAndHash("antiga") })
      .where(eq(users.id, owner.id))
      .run();
    testDb
      .update(users)
      .set({ password: await saltAndHash("antiga") })
      .where(eq(users.id, other.id))
      .run();
    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const change = new MutationObserver(client, authMutations.changePassword());
    const next = { password: "nova123", confirmPassword: "nova123" };

    await expect(
      change.mutate({ currentPassword: "errada", ...next }),
    ).rejects.toThrow("A senha atual está incorreta.");
    await expect(
      change.mutate({
        currentPassword: "antiga",
        password: "nova123",
        confirmPassword: "outra",
      }),
    ).rejects.toThrow("As senhas não coincidem");
    await change.mutate({ currentPassword: "antiga", ...next });

    const login = (username: string, password: string) =>
      AuthRepository.login({ username, password });
    await expect(login(owner.username, "antiga")).rejects.toThrow(
      ForbiddenException,
    );
    expect((await login(owner.username, "nova123")).id).toBe(owner.id);
    expect((await login(other.username, "antiga")).id).toBe(other.id);
  });

  test("cadastro incompleto não persiste usuário e apresenta uma única mensagem de validação", async () => {
    const client = createQueryClient();
    useRegisterStore.getState().reset();

    await expect(
      new MutationObserver(client, authMutations.register()).mutate(),
    ).rejects.toThrow();
    expect(testDb.select().from(users).all()).toEqual([]);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useToastStore.getState().currentToast).toMatchObject({
      type: "error",
      message: "Informe o primeiro nome",
    });
  });

  test("cadastro completo autentica com a senha escolhida sem expor senha na sessão", async () => {
    const client = createQueryClient();
    useRegisterStore.getState().updateRegister({
      firstName: "Ana",
      secondName: "Silva",
      username: "ana_nova",
      birthDate: new Date(2000, 1, 29),
      password: "segredo123",
      confirmPassword: "segredo123",
      gender: ["female", "non_binary"],
      pronoun: ["she_her", "they_them"],
    });

    await new MutationObserver(client, authMutations.register()).mutate();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user).not.toHaveProperty("password");
    expect(useRegisterStore.getState().register).toEqual({});

    useAuthStore.getState().logout();
    const logged = await new MutationObserver(
      client,
      authMutations.login(),
    ).mutate({
      username: "ana_nova",
      password: "segredo123",
    });
    expect(logged.username).toBe("ana_nova");
    expect(selectGenders(useAuthStore.getState())).toEqual([
      "female",
      "non_binary",
    ]);
    expect(selectPronouns(useAuthStore.getState())).toEqual([
      "she_her",
      "they_them",
    ]);
    expect(useAuthStore.getState().user).not.toHaveProperty("password");
  });
});
