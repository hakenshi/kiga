export const defaultFontName = "Plus Jakarta Sans";

export const bundledFontFamilies: Record<string, string> = {
  [defaultFontName]: "PlusJakartaSans_400Regular",
  Newsreader: "Newsreader_400Regular",
  "JetBrains Mono": "JetBrainsMono_400Regular",
};

export function resolveFontFamily(name: string): string {
  return bundledFontFamilies[name] ?? bundledFontFamilies[defaultFontName];
}
