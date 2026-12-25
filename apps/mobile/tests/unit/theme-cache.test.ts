import {
  afterEach,
  beforeEach,
  describe,
  expect,
  setSystemTime,
  test,
} from "bun:test";
import {
  resolveBannerGradient,
  tailwindColorFamilies,
} from "../../src/lib/data/colors";
import { monochromeDark, monochromeLight } from "../../src/lib/data/themes";
import { users } from "../../src/lib/db/schema";
import { themeInsertSchema } from "../../src/lib/db/zod/schemas/theme/index.schema";
import { resetDatabase, testDb } from "../helpers/database";
import { storageValues as values } from "../helpers/storage";

const { useAuthStore } = await import("../../src/stores/auth-store");
const { useNewThemeCacheStore } =
  await import("../../src/stores/new-theme-cache-store");
const { useThemeSwitcher } =
  await import("../../src/stores/theme-switcher-store");

const user: User = {
  id: 7,
  username: "theme_cache_test",
  firstName: "Theme",
  secondName: "Test",
  birthDate: new Date(2000, 0, 1),
  gender: null,
  pronoun: null,
  bannerColor: "#18181B",
  createdAt: new Date(2026, 0, 1),
};

beforeEach(() => {
  resetDatabase();
  testDb
    .insert(users)
    .values([
      { ...user, password: "hash" },
      { ...user, id: 8, username: "outra_conta_tema", password: "hash" },
    ])
    .run();
  values.clear();
  useAuthStore.getState().setUser({ user, isAuthenticated: true });
  useNewThemeCacheStore.getState().clear();
});

afterEach(() => {
  setSystemTime();
  useNewThemeCacheStore.getState().clear();
  useAuthStore.getState().logout();
  values.clear();
});

describe("useNewThemeCacheStore", () => {
  test("altera nome e cores isolando as variantes light e dark", () => {
    const before = Date.now();

    useNewThemeCacheStore.getState().setName("Azul da manhã");
    useNewThemeCacheStore.getState().setVariant("dark");
    useNewThemeCacheStore.getState().setColor("light", "primary", "#2B7FFF");
    useNewThemeCacheStore.getState().setColor("dark", "background", "#0F172B");

    const state = useNewThemeCacheStore.getState();
    expect(state.name).toBe("Azul da manhã");
    expect(state.variant).toBe("dark");
    expect(state.themes.light.primary).toBe("#2B7FFF");
    expect(state.themes.light.background).toBe(monochromeLight.background);
    expect(state.themes.dark.background).toBe("#0F172B");
    expect(state.themes.dark.primary).toBe(monochromeDark.primary);
    expect(state.userId).toBe(user.id);
    expect(state.expiresAt).toBeGreaterThanOrEqual(before + 15 * 60_000);
  });

  test("clear restaura os valores padrão e limpa o prazo", () => {
    useNewThemeCacheStore.getState().setName("Temporário");
    useNewThemeCacheStore.getState().setColor("light", "card", "#EFF6FF");

    useNewThemeCacheStore.getState().clear();

    const state = useNewThemeCacheStore.getState();
    expect(state.name).toBe("");
    expect(state.variant).toBe("light");
    expect(state.themes.light).toEqual(monochromeLight);
    expect(state.themes.dark).toEqual(monochromeDark);
    expect(state.userId).toBeNull();
    expect(state.expiresAt).toBe(0);
  });

  test("load prepara a edição de um tema e startNew só descarta o rascunho de edição", () => {
    const store = useNewThemeCacheStore.getState;
    store().setName("Tema novo");
    store().startNew();
    expect(store().name).toBe("Tema novo");

    store().load({
      ...monochromeDark,
      id: 90,
      userId: user.id,
      name: "Meu escuro",
      variant: "dark",
      primary: "#2B7FFF",
      uiFont: 1,
      uiFontSize: 16,
      noteFont: 1,
      noteFontSize: 16,
    });
    expect(store()).toMatchObject({
      themeId: 90,
      name: "Meu escuro",
      variant: "dark",
      userId: user.id,
    });
    expect(store().themes).toEqual({
      light: monochromeLight,
      dark: { ...monochromeDark, primary: "#2B7FFF" },
    });

    store().startNew();
    expect(store()).toMatchObject({ themeId: null, name: "" });
  });

  test("revalidate preserva rascunho válido sem renovar prazo e descarta após expirar", () => {
    const start = new Date("2026-12-09T10:00:00Z");
    setSystemTime(start);

    useNewThemeCacheStore.getState().setColor("light", "primary", "#8E51FF");
    const deadline = useNewThemeCacheStore.getState().expiresAt;

    setSystemTime(new Date(start.getTime() + 5 * 60_000));
    expect(useNewThemeCacheStore.getState().revalidate()).toBe(true);
    expect(useNewThemeCacheStore.getState().themes.light.primary).toBe(
      "#8E51FF",
    );
    expect(useNewThemeCacheStore.getState().expiresAt).toBe(deadline);

    setSystemTime(new Date(start.getTime() + 15 * 60_000));
    expect(useNewThemeCacheStore.getState().revalidate()).toBe(false);
    expect(useNewThemeCacheStore.getState().themes.light.primary).toBe(
      monochromeLight.primary,
    );
  });

  test("revalidate descarta rascunho salvo por outra conta", () => {
    useNewThemeCacheStore.getState().setName("Meu tema");
    useNewThemeCacheStore.getState().setColor("dark", "primary", "#FB2C36");

    useAuthStore.getState().setUser({
      user: { ...user, id: 8, username: "outra_conta_tema" },
      isAuthenticated: true,
    });

    expect(useNewThemeCacheStore.getState().revalidate()).toBe(false);
    expect(useNewThemeCacheStore.getState().name).toBe("");
    expect(useNewThemeCacheStore.getState().themes.dark.primary).toBe(
      monochromeDark.primary,
    );
  });

  test("reidrata dados válidos mesclando cores faltantes e ignora cache expirado", async () => {
    const validDeadline = Date.now() + 10 * 60_000;
    values.set(
      "newThemeDraft",
      JSON.stringify({
        state: {
          name: "Persistido",
          themes: { light: { primary: "#00C950" }, dark: {} },
          userId: user.id,
          expiresAt: validDeadline,
        },
        version: 0,
      }),
    );

    await useNewThemeCacheStore.persist.rehydrate();
    expect(useNewThemeCacheStore.getState().name).toBe("Persistido");
    expect(useNewThemeCacheStore.getState().themes.light.primary).toBe(
      "#00C950",
    );
    expect(useNewThemeCacheStore.getState().themes.light.background).toBe(
      monochromeLight.background,
    );

    useNewThemeCacheStore.getState().clear();
    values.set(
      "newThemeDraft",
      JSON.stringify({
        state: {
          name: "Expirado",
          themes: { light: { primary: "#FF2056" }, dark: {} },
          userId: user.id,
          expiresAt: Date.now() - 1000,
        },
        version: 0,
      }),
    );

    await useNewThemeCacheStore.persist.rehydrate();
    expect(useNewThemeCacheStore.getState().name).toBe("");
    expect(useNewThemeCacheStore.getState().themes.light.primary).toBe(
      monochromeLight.primary,
    );
  });
});

describe("useThemeSwitcher", () => {
  test("persiste modo claro, escuro e sistema e ignora valor inválido", async () => {
    useThemeSwitcher.getState().setMode("dark");
    expect(useThemeSwitcher.getState().mode).toBe("dark");
    expect(useThemeSwitcher.getState().modes).toEqual([
      "light",
      "dark",
      "system",
    ]);

    values.set(
      "themeMode",
      JSON.stringify({ state: { mode: "system" }, version: 0 }),
    );
    await useThemeSwitcher.persist.rehydrate();
    expect(useThemeSwitcher.getState().mode).toBe("system");

    values.set(
      "themeMode",
      JSON.stringify({ state: { mode: "invalido" }, version: 0 }),
    );
    await useThemeSwitcher.persist.rehydrate();
    expect(useThemeSwitcher.getState().mode).toBe("system");
  });
});

describe("validação e paleta de cores de tema", () => {
  test("themeInsertSchema rejeita nome vazio ou só espaços e aceita tema completo", () => {
    const base: ThemeInsert = {
      name: "   ",
      variant: "light",
      ...monochromeLight,
      uiFont: 1,
      uiFontSize: 16,
      noteFont: 1,
      noteFontSize: 16,
    };

    const invalid = themeInsertSchema.safeParse(base);
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.message).toBe(
        "Informe um nome para o tema.",
      );
    }

    const valid = themeInsertSchema.safeParse({ ...base, name: "  Manhã  " });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.name).toBe("Manhã");
    }
  });

  test("paleta contém as 26 famílias com 11 tons hex válidos cada", () => {
    expect(tailwindColorFamilies).toHaveLength(26);
    for (const family of tailwindColorFamilies) {
      expect(family.shades).toHaveLength(11);
      expect(family.preview).toMatch(/^#[0-9A-F]{6}$/);
      for (const shade of family.shades) {
        expect(shade).toMatch(/^#[0-9A-F]{6}$/);
      }
    }
  });

  test("resolveBannerGradient gera faixa 400→500→600 para cores Tailwind e deriva tons para cores customizadas", () => {
    expect(resolveBannerGradient("#2B7FFF")).toEqual([
      "#51A2FF",
      "#2B7FFF",
      "#155DFC",
    ]);
    expect(resolveBannerGradient("#18181B")).toEqual([
      "#9F9FA9",
      "#71717B",
      "#52525C",
    ]);

    const custom = resolveBannerGradient("#7A6A48");
    expect(custom).toHaveLength(3);
    expect(custom[1]).toBe("#7A6A48");
    expect(custom[0]).not.toBe(custom[1]);
    expect(custom[2]).not.toBe(custom[1]);
  });
});
