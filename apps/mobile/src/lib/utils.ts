import { format, isThisYear, isToday, isValid } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Gender, Pronoun } from "@/lib/db/schema";

export function formatNoteDate(
  rawDate?: Date | string | number | null,
): string {
  if (!rawDate) return "";
  const date = new Date(rawDate);
  if (!isValid(date)) return "";

  const pattern = isToday(date)
    ? "'Hoje'"
    : isThisYear(date)
      ? "dd 'de' MMM"
      : "dd 'de' MMM yyyy";
  return format(date, `${pattern} '·' HH:mm`, { locale: ptBR });
}

/**
 * Aplica máscara de data no formato DD/MM/AAAA conforme o usuário digita.
 */
export function formatDateMask(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/**
 * Converte string de data para o formato mascarado DD/MM/AAAA.
 */
export function toMaskedDate(value: string): string {
  if (value.includes("/")) return value;
  const d = new Date(value);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Conta palavras em um texto ignorando espaços extras.
 */
export function countWords(str: string): number {
  if (!str) return 0;
  return str.trim().split(/\s+/).filter(Boolean).length;
}

export function toggleSelectedId(selectedIds: number[], id: number): number[] {
  if (selectedIds.includes(id)) {
    return selectedIds.filter((selectedId) => selectedId !== id);
  }
  return [...selectedIds, id];
}

/**
 * "Prefiro não dizer" não convive com nenhum outro gênero.
 */
export function toggleGender(selected: Gender[], gender: Gender): Gender[] {
  if (selected.includes(gender)) return selected.filter((g) => g !== gender);
  if (gender === "prefer_not_to_say") return [gender];
  return [...selected.filter((g) => g !== "prefer_not_to_say"), gender];
}

export function togglePronoun(
  selected: Pronoun[],
  pronoun: Pronoun,
): Pronoun[] {
  if (selected.includes(pronoun)) return selected.filter((p) => p !== pronoun);
  return [...selected, pronoun];
}
