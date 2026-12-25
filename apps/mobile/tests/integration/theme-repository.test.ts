import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  MutationObserver,
  QueryObserver,
  type QueryClient,
} from "@tanstack/react-query";
import { monochromeDark, monochromeLight } from "../../src/lib/data/themes";
import { DatabaseException } from "../../src/lib/exceptions/database/index.exception";
import { NotFoundException } from "../../src/lib/exceptions/not-found/index.exception";
import { ValidationException } from "../../src/lib/exceptions/validation/index.exception";
import { createQueryClient } from "../../src/lib/query-client";
import { themeMutations } from "../../src/queries/themes/mutations";
import { themeQueries } from "../../src/queries/themes/queries";
import { ThemeRepository } from "../../src/repositories/theme-repository";
import { useAuthStore } from "../../src/stores/auth-store";
import { useToastStore } from "../../src/stores/toast-store";
import { resetDatabase } from "../helpers/database";
import { seedAppearance, seedUsers } from "../helpers/seed";

let client: QueryClient;
let owner: User;
let other: User;

beforeEach(() => {
  resetDatabase();
  seedAppearance();
  const seeded = seedUsers();
  owner = seeded.owner;
  other = seeded.other;
  client = createQueryClient();
  useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
});

afterEach(() => {
  client.clear();
  useToastStore.getState().dismiss();
  useAuthStore.getState().logout();
});

function makeThemePayload(overrides: Partial<ThemeInsert> = {}): ThemeInsert {
  const variant = overrides.variant ?? "light";
  const base = variant === "dark" ? monochromeDark : monochromeLight;
  return {
    name: "Meu Tema",
    variant,
    ...base,
    uiFont: 1,
    uiFontSize: 16,
    noteFont: 1,
    noteFontSize: 16,
    ...overrides,
  };
}

describe("ThemeRepository com SQLite", () => {
  test("sem sessão ativa lista só os temas padrão, com o Padrão primeiro nas duas variantes", () => {
    ThemeRepository.create(makeThemePayload());
    useAuthStore.getState().logout();

    expect(ThemeRepository.findMany()).toHaveLength(64);
    for (const variant of ["light", "dark"] as const) {
      expect(ThemeRepository.search("", { variant })[0]?.name).toBe("Padrão");
    }
  });

  test("search filtra por nome e variante, mantendo o tema em uso primeiro", () => {
    const kanagawaLight = ThemeRepository.search("Kanagawa", {
      variant: "light",
    });
    expect(kanagawaLight).toHaveLength(1);
    expect(kanagawaLight[0]?.name).toBe("Kanagawa");

    ThemeRepository.activate(kanagawaLight[0]!.id);

    expect(ThemeRepository.search("", { variant: "light" })[0]?.id).toBe(
      kanagawaLight[0]!.id,
    );
  });

  test("create salva tema customizado do usuário e valida nome obrigatório", () => {
    expect(() =>
      ThemeRepository.create(makeThemePayload({ name: "   " })),
    ).toThrow(ValidationException);

    const created = ThemeRepository.create(
      makeThemePayload({ name: "Manhã Azul", primary: "#2B7FFF" }),
    );
    expect(created.name).toBe("Manhã Azul");
    expect(created.primary).toBe("#2B7FFF");
    expect(created.userId).toBe(owner.id);
    expect(ThemeRepository.findOne(created.id)?.name).toBe("Manhã Azul");
  });

  test("cada conta vê e ativa seus temas sem mudar os da outra", () => {
    const nordLight = ThemeRepository.search("Nord", { variant: "light" })[0]!;
    const draculaDark = ThemeRepository.search("Dracula", {
      variant: "dark",
    })[0]!;
    const mine = ThemeRepository.create(makeThemePayload());
    ThemeRepository.activate(nordLight.id);
    ThemeRepository.activate(draculaDark.id);

    useAuthStore.getState().setUser({ user: other, isAuthenticated: true });
    expect(ThemeRepository.search("Meu Tema")).toEqual([]);
    expect(() => ThemeRepository.activate(mine.id)).toThrow(NotFoundException);
    expect(ThemeRepository.search("", { variant: "light" })[0]?.name).toBe(
      "Padrão",
    );
    expect(ThemeRepository.search("", { variant: "dark" })[0]?.name).toBe(
      "Padrão",
    );

    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    expect(ThemeRepository.search("Meu Tema")).toEqual([mine]);
    expect(ThemeRepository.search("", { variant: "light" })[0]).toEqual(
      nordLight,
    );
    expect(ThemeRepository.search("", { variant: "dark" })[0]).toEqual(
      draculaDark,
    );
  });

  test("excluir o tema em uso volta para o Padrão", () => {
    const mine = ThemeRepository.create(makeThemePayload());
    ThemeRepository.activate(mine.id);
    ThemeRepository.delete(mine.id);
    expect(ThemeRepository.search("", { variant: "light" })[0]?.name).toBe(
      "Padrão",
    );
  });

  test("update altera só temas da própria conta", () => {
    const preset = ThemeRepository.search("Nord", { variant: "light" })[0]!;
    const mine = ThemeRepository.create(makeThemePayload());
    expect(ThemeRepository.update({ name: "Novo" }, mine.id).name).toBe("Novo");
    expect(() => ThemeRepository.update({ name: "Novo" }, preset.id)).toThrow(
      DatabaseException,
    );
  });

  test("delete remove somente tema do próprio usuário e preserva presets e temas de outra conta", () => {
    const preset = ThemeRepository.search("Nord", { variant: "light" })[0]!;
    const mine = ThemeRepository.create(
      makeThemePayload({ name: "Meu Exclusivo" }),
    );

    useAuthStore.getState().setUser({ user: other, isAuthenticated: true });
    expect(ThemeRepository.delete(mine.id)).toHaveLength(0);
    expect(ThemeRepository.delete(preset.id)).toHaveLength(0);

    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const deleted = ThemeRepository.delete(mine.id);
    expect(deleted).toHaveLength(1);
    expect(ThemeRepository.findOne(mine.id)).toBeUndefined();
    expect(ThemeRepository.findOne(preset.id)).toBeDefined();
  });
});

describe("queries e mutations de temas", () => {
  test("list entrega temas no primeiro snapshot mesmo deslogado", () => {
    useAuthStore.getState().logout();

    const observer = new QueryObserver(
      client,
      themeQueries.list(null, "light"),
    );
    const result = observer.getCurrentResult();
    expect(result.isPending).toBe(false);
    expect(result.data?.length).toBe(32);
    expect(result.data?.[0]?.name).toBe("Padrão");
  });

  test("create e activate atualizam o cache colocando o tema ativado no topo da lista", async () => {
    const createMutation = new MutationObserver(
      client,
      themeMutations.create(),
    );
    const activateMutation = new MutationObserver(
      client,
      themeMutations.activate(),
    );

    const created = await createMutation.mutate(
      makeThemePayload({ name: "Café com chuva", background: "#F5F5F4" }),
    );
    await activateMutation.mutate(created.id);

    const list = await client.fetchQuery(themeQueries.list(owner.id, "light"));
    expect(list[0]?.id).toBe(created.id);
    expect(list[0]?.background).toBe("#F5F5F4");
  });
});
