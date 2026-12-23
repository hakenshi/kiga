import type { Metadata } from "next";
import type { CSSProperties } from "react";
import ClosingSection from "@/components/landing/closing-section";
import ConnectSection from "@/components/landing/connect-section";
import FaqSection from "@/components/landing/faq-section";
import LandingFooter from "@/components/landing/footer";
import HeroSection from "@/components/landing/hero-section";
import PricingSection from "@/components/landing/pricing-section";
import ToolsSection from "@/components/landing/tools-section";
import TrackingSection from "@/components/landing/tracking-section";
import { THEMES } from "@kiga/ui/lib/themes";

export const metadata: Metadata = {
  title: "Kiga Pro",
  description:
    "Humor, pensamentos, atividades e medicação dos seus pacientes num painel só, entre uma sessão e outra.",
};

const { dark } = THEMES[0];

/** A página é sempre escura, seja qual for a preferência do sistema. */
const darkTheme = {
  colorScheme: "dark",
  "--background": dark.background,
  "--card": dark.card,
  "--border": dark.border,
  "--foreground": dark.foreground,
  "--muted-foreground": dark.mutedForeground,
  "--primary": dark.primary,
  "--primary-foreground": dark.primaryForeground,
  "--secondary": dark.secondary,
  "--secondary-foreground": dark.secondaryForeground,
  "--accent": dark.accent,
  "--accent-foreground": dark.accentForeground,
} as CSSProperties;

export default function LandingPage() {
  return (
    <div
      lang="pt-BR"
      className="bg-background text-foreground"
      style={darkTheme}
    >
      <main>
        <HeroSection />
        <TrackingSection />
        <ToolsSection />
        <ConnectSection />
        <PricingSection />
        <FaqSection />
        <ClosingSection />
      </main>
      <LandingFooter />
    </div>
  );
}
