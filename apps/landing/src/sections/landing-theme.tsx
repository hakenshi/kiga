import {
  createContext,
  useContext,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import type { EditorProps } from "@kiga/ui/threejs/phone-screen";
import {
  THEMES,
  type Theme,
  type ThemeColors,
  type ThemeVariant,
} from "@kiga/ui/lib/themes";

function toScreen({
  background,
  foreground,
  primary,
  primaryForeground,
}: ThemeColors): EditorProps {
  return { background, foreground, primary, primaryForeground };
}

/** Troca o tema num fade da página inteira, para o CSS e os modelos 3D mudarem juntos. */
function withFade(update: () => void) {
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
}

function useThemeState() {
  const [index, setIndex] = useState(0);
  const [variant, setVariant] = useState<ThemeVariant>("dark");
  const [edited, setEdited] = useState<Partial<ThemeColors>>({});

  const colors: ThemeColors = { ...THEMES[index][variant], ...edited };
  const opposite: ThemeVariant = variant === "dark" ? "light" : "dark";

  const select = (next: number) =>
    withFade(() => {
      setIndex(next);
      setEdited({});
    });

  return {
    name: THEMES[index].name,
    variant,
    colors,
    options: THEMES.map((theme) => ({
      name: theme.name,
      swatches: [theme[variant].primary, theme[variant].accent],
      selected: theme === THEMES[index],
    })),
    screen: toScreen(colors),
    // Os celulares de trás mostram os dois próximos temas, um deles na variante oposta
    leftScreen: toScreen(THEMES[(index + 1) % THEMES.length][variant]),
    rightScreen: toScreen(THEMES[(index + 2) % THEMES.length][opposite]),
    selectTheme: (name: Theme["name"]) =>
      select(THEMES.findIndex((theme) => theme.name === name)),
    shuffleTheme: () =>
      select(
        (index + 1 + Math.floor(Math.random() * (THEMES.length - 1))) %
          THEMES.length,
      ),
    toggleVariant: () =>
      withFade(() => {
        setVariant(opposite);
        setEdited({});
      }),
    editColor: (key: keyof ThemeColors, color: string) =>
      setEdited((current) => ({ ...current, [key]: color })),
  };
}

const LandingThemeContext = createContext<ReturnType<
  typeof useThemeState
> | null>(null);

export function useLandingTheme() {
  const theme = useContext(LandingThemeContext);
  if (!theme)
    throw new Error("useLandingTheme precisa estar dentro de LandingTheme.");
  return theme;
}

/** Aplica o tema escolhido às variáveis de cor de toda a landing page. */
export default function LandingTheme({ children }: { children: ReactNode }) {
  const theme = useThemeState();
  const { colors, variant } = theme;

  return (
    <LandingThemeContext value={theme}>
      <div
        className="flex min-h-screen flex-col bg-background text-foreground"
        style={
          {
            colorScheme: variant,
            "--background": colors.background,
            "--card": colors.card,
            "--border": colors.border,
            "--foreground": colors.foreground,
            "--muted-foreground": colors.mutedForeground,
            "--primary": colors.primary,
            "--primary-foreground": colors.primaryForeground,
            "--secondary": colors.secondary,
            "--secondary-foreground": colors.secondaryForeground,
            "--accent": colors.accent,
            "--accent-foreground": colors.accentForeground,
          } as CSSProperties
        }
      >
        {children}
      </div>
    </LandingThemeContext>
  );
}
