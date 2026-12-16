import { beforeEach, describe, expect, test } from "bun:test";
import { useFaqStore } from "../../src/stores/faq-store";

beforeEach(() => {
  useFaqStore.getState().reset();
});

describe("useFaqStore", () => {
  test("carrega todos os capítulos e permite filtrar por categoria", () => {
    const initial = useFaqStore.getState();
    expect(initial.categories.length).toBeGreaterThanOrEqual(6);
    expect(initial.selectedCategoryId).toBe("all");
    expect(initial.categoryTabs[0]).toEqual({ id: "all", label: "Tudo" });

    initial.selectCategory("statistics");
    const filtered = useFaqStore.getState();
    expect(filtered.selectedCategoryId).toBe("statistics");
    expect(filtered.categories).toHaveLength(1);
    expect(filtered.categories[0]?.id).toBe("statistics");
  });

  test("busca sem diferenciar acentos e expande automaticamente quando há um único resultado", () => {
    useFaqStore.getState().setQuery("quadradinhos");

    const state = useFaqStore.getState();
    expect(state.isSearching).toBe(true);
    expect(state.resultCount).toBe(1);
    expect(state.resultLabel).toBe("1 tópico encontrado");
    expect(state.expandedId).toBe("read-heatmap");
  });

  test("retorna lista vazia com rótulo coerente quando nenhum tópico corresponde", () => {
    useFaqStore.getState().setQuery("termo-que-nao-existe");

    const state = useFaqStore.getState();
    expect(state.categories).toEqual([]);
    expect(state.resultCount).toBe(0);
    expect(state.resultLabel).toBe("Nenhum resultado");
  });

  test("toggleItem abre e recolhe um tópico e reset restaura o estado inicial", () => {
    useFaqStore.getState().toggleItem("create-note");
    expect(useFaqStore.getState().expandedId).toBe("create-note");

    useFaqStore.getState().toggleItem("create-note");
    expect(useFaqStore.getState().expandedId).toBeNull();

    useFaqStore.getState().setQuery("offline");
    useFaqStore.getState().reset();
    expect(useFaqStore.getState().query).toBe("");
    expect(useFaqStore.getState().isSearching).toBe(false);
    expect(useFaqStore.getState().selectedCategoryId).toBe("all");
  });
});
