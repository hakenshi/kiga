import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  MutationObserver,
  QueryObserver,
  type QueryClient,
} from "@tanstack/react-query";
import { monochromeDark, monochromeLight } from "../../src/lib/data/themes";
import { seedDatabase } from "../../src/lib/db/seed";
import { ValidationException } from "../../src/lib/exceptions/validation/index.exception";
import { createQueryClient } from "../../src/lib/query-client";
import { themeMutations } from "../../src/queries/themes/mutations";
import { themeQueries } from "../../src/queries/themes/queries";
import { ThemeRepository } from "../../src/repositories/theme-repository";
import { useAuthStore } from "../../src/stores/auth-store";
import { useToastStore } from "../../src/stores/toast-store";
import { resetDatabase } from "../helpers/database";
import { seedUsers } from "../helpers/seed";

let client: QueryClient;
let owner: User;
let other: User;

beforeEach(() => {
  resetDatabase();
  seedDatabase();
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
    active: false,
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
  test("findMany retorna todos os temas mesmo sem sessão ativa e ativa o padrão nas duas variantes", () => {
    useAuthStore.getState().logout();

    const all = ThemeRepository.findMany();
    expect(all).toHaveLength(64);
    expect(all.some((t) => t.variant === "light")).toBe(true);
    expect(all.some((t) => t.variant === "dark")).toBe(true);

    const activeLight = ThemeRepository.search("", {
      variant: "light",
      active: true,
    });
    const activeDark = ThemeRepository.search("", {
      variant: "dark",
      active: true,
    });
    expect(activeLight.map((t) => t.name)).toEqual(["Padrão"]);
    expect(activeDark.map((t) => t.name)).toEqual(["Padrão"]);
  });

  test("search filtra por nome, variante e active, mantendo o tema ativo primeiro", () => {
    const kanagawaLight = ThemeRepository.search("Kanagawa", {
      variant: "light",
    });
    expect(kanagawaLight).toHaveLength(1);
    expect(kanagawaLight[0]?.name).toBe("Kanagawa");

    ThemeRepository.update({ active: true }, kanagawaLight[0]!.id);

    const lightThemes = ThemeRepository.search("", { variant: "light" });
    expect(lightThemes[0]?.id).toBe(kanagawaLight[0]!.id);
    expect(lightThemes[0]?.active).toBe(true);

    const onlyActive = ThemeRepository.search("", {
      variant: "light",
      active: true,
    });
    expect(onlyActive).toHaveLength(1);
    expect(onlyActive[0]?.id).toBe(kanagawaLight[0]!.id);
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

  test("ativar um tema desativa apenas os outros da mesma variante", () => {
    const azulLight = ThemeRepository.search("Azul", { variant: "light" }).find(
      (t) => t.name === "Azul",
    )!;
    const draculaDark = ThemeRepository.search("Dracula", {
      variant: "dark",
    })[0]!;
    const nordLight = ThemeRepository.search("Nord", { variant: "light" })[0]!;

    ThemeRepository.update({ active: true }, azulLight.id);
    ThemeRepository.update({ active: true }, draculaDark.id);
    ThemeRepository.update({ active: true }, nordLight.id);

    const activeLight = ThemeRepository.search("", {
      variant: "light",
      active: true,
    });
    const activeDark = ThemeRepository.search("", {
      variant: "dark",
      active: true,
    });

    expect(activeLight.map((t) => t.id)).toEqual([nordLight.id]);
    expect(activeDark.map((t) => t.id)).toEqual([draculaDark.id]);
    expect(ThemeRepository.findOne(nordLight.id)?.userId).toBeNull();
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

    const observer = new QueryObserver(client, themeQueries.list("light"));
    const result = observer.getCurrentResult();
    expect(result.isPending).toBe(false);
    expect(result.data?.length).toBe(32);
    expect(result.data?.[0]?.name).toBe("Padrão");
  });

  test("create e update invalidam o cache colocando o tema ativado no topo da lista", async () => {
    const createMutation = new MutationObserver(
      client,
      themeMutations.create(),
    );
    const updateMutation = new MutationObserver(
      client,
      themeMutations.update(),
    );

    const created = await createMutation.mutate(
      makeThemePayload({ name: "Café com chuva", background: "#F5F5F4" }),
    );
    await updateMutation.mutate({
      themeId: created.id,
      data: { active: true },
    });

    const list = await client.fetchQuery(themeQueries.list("light"));
    expect(list[0]?.id).toBe(created.id);
    expect(list[0]?.active).toBe(true);
    expect(list[0]?.background).toBe("#F5F5F4");
  });
});
