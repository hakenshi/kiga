import { create } from "zustand";
import faqData from "@/lib/data/settings-faq.json";

export type FaqVisualKind = "rpd-tags" | "mood-scale";

export interface FaqStep {
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  keywords: string[];
  intro: string;
  steps?: FaqStep[];
  tip?: string;
  visual?: FaqVisualKind;
}

export interface FaqCategory {
  id: string;
  shortLabel: string;
  title: string;
  description: string;
  countLabel: string;
  items: FaqItem[];
}

export interface FaqCategoryTab {
  id: string;
  label: string;
}

function formatTopicCount(count: number) {
  if (count === 1) return "1 tópico";
  return `${count} tópicos`;
}

const ALL_CATEGORIES: FaqCategory[] = faqData.categories.map((category) => ({
  ...category,
  items: category.items as FaqItem[],
  countLabel: formatTopicCount(category.items.length),
}));

const CATEGORY_TABS: readonly FaqCategoryTab[] = [
  { id: "all", label: faqData.allCategoriesLabel },
  ...ALL_CATEGORIES.map((category) => ({
    id: category.id,
    label: category.shortLabel,
  })),
];

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function resolveCategories(
  query: string,
  selectedCategoryId: string,
): {
  categories: FaqCategory[];
  resultCount: number;
  resultLabel: string;
  singleMatchId: string | null;
} {
  const normalized = normalize(query);

  if (!normalized) {
    const visible =
      selectedCategoryId === "all"
        ? ALL_CATEGORIES
        : ALL_CATEGORIES.filter(
            (category) => category.id === selectedCategoryId,
          );

    const total = visible.reduce(
      (sum, category) => sum + category.items.length,
      0,
    );
    return {
      categories: visible,
      resultCount: total,
      resultLabel: "",
      singleMatchId: null,
    };
  }

  const terms = normalized.split(/\s+/);
  const categories: FaqCategory[] = [];
  let resultCount = 0;
  let lastMatchId: string | null = null;

  for (const category of ALL_CATEGORIES) {
    const matchedItems = category.items.filter((item) => {
      const haystack = normalize(
        [
          category.title,
          category.shortLabel,
          item.question,
          item.intro,
          item.tip ?? "",
          ...item.keywords,
          ...(item.steps ?? []).flatMap((step) => [
            step.title,
            step.description,
          ]),
        ].join(" "),
      );
      return terms.every((term) => haystack.includes(term));
    });

    if (matchedItems.length > 0) {
      categories.push({
        ...category,
        items: matchedItems,
        countLabel: formatTopicCount(matchedItems.length),
      });
      resultCount += matchedItems.length;
      lastMatchId = matchedItems[0]?.id ?? null;
    }
  }

  let resultLabel = "Nenhum resultado";
  if (resultCount === 1) {
    resultLabel = "1 tópico encontrado";
  } else if (resultCount > 1) {
    resultLabel = `${resultCount} tópicos encontrados`;
  }

  return {
    categories,
    resultCount,
    resultLabel,
    singleMatchId: resultCount === 1 ? lastMatchId : null,
  };
}

interface FaqState {
  query: string;
  selectedCategoryId: string;
  isSearching: boolean;
  expandedId: string | null;
  categoryTabs: readonly FaqCategoryTab[];
  categories: FaqCategory[];
  resultCount: number;
  resultLabel: string;
}

interface FaqActions {
  setQuery: (query: string) => void;
  selectCategory: (categoryId: string) => void;
  toggleItem: (id: string) => void;
  reset: () => void;
}

export const useFaqStore = create<FaqState & FaqActions>()((set) => ({
  query: "",
  selectedCategoryId: "all",
  isSearching: false,
  expandedId: null,
  categoryTabs: CATEGORY_TABS,
  categories: ALL_CATEGORIES,
  resultCount: ALL_CATEGORIES.reduce((sum, c) => sum + c.items.length, 0),
  resultLabel: "",
  setQuery: (query) =>
    set((state) => {
      const { categories, resultCount, resultLabel, singleMatchId } =
        resolveCategories(query, state.selectedCategoryId);
      return {
        query,
        isSearching: query.trim().length > 0,
        categories,
        resultCount,
        resultLabel,
        expandedId: singleMatchId ?? state.expandedId,
      };
    }),
  selectCategory: (categoryId) =>
    set(() => {
      const { categories, resultCount, resultLabel } = resolveCategories(
        "",
        categoryId,
      );
      return {
        query: "",
        isSearching: false,
        selectedCategoryId: categoryId,
        categories,
        resultCount,
        resultLabel,
        expandedId: null,
      };
    }),
  toggleItem: (id) =>
    set((state) => ({
      expandedId: state.expandedId === id ? null : id,
    })),
  reset: () =>
    set({
      query: "",
      selectedCategoryId: "all",
      isSearching: false,
      expandedId: null,
      categories: ALL_CATEGORIES,
      resultCount: ALL_CATEGORIES.reduce((sum, c) => sum + c.items.length, 0),
      resultLabel: "",
    }),
}));
