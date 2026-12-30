import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check, SlidersHorizontal } from "lucide-react";
import { useRef, useState } from "react";
import { assetsUrl } from "@/env";
import { useLandingTheme } from "@/sections/landing-theme";
import PhoneFan from "@kiga/ui/threejs/phone-fan";
import { Button } from "@kiga/ui/components/button";
import type { ThemeColors } from "@kiga/ui/lib/themes";

const NOTE_TEXT =
  "Hoje eu disse pra minha mãe que não ia no domingo. Ela só disse “tá bom, filha”. Mesmo assim, me senti culpada.";

const EDITABLE_COLORS: { key: keyof ThemeColors; label: string }[] = [
  { key: "background", label: "Fundo" },
  { key: "card", label: "Cartões" },
  { key: "foreground", label: "Texto" },
  { key: "primary", label: "Destaque" },
];

export default function ThemesSection() {
  const theme = useLandingTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const phonesRef = useRef<HTMLDivElement>(null);

  const [fanOpen, setFanOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  useGSAP(
    () => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            once: true,
          },
        })
        .from("[data-reveal]", {
          y: 24,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power2.out",
        });

      const media = gsap.matchMedia();

      // No celular os aparelhos ficam abaixo do texto: o leque abre quando eles aparecem
      media.add("(width < 64rem)", () => {
        ScrollTrigger.create({
          trigger: phonesRef.current,
          start: "top 60%",
          once: true,
          onEnter: () => setFanOpen(true),
        });
      });

      media.add("(width >= 64rem)", () => {
        // Os celulares sobem juntos assim que a seção aparece
        gsap.from(phonesRef.current, {
          yPercent: 105,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            once: true,
          },
        });

        // O leque espera a seção ocupar a tela, senão abriria antes de dar para ver
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 35%",
          once: true,
          onEnter: () => setFanOpen(true),
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="temas">
      <div className="relative top-0 grid grid-cols-1 items-center gap-12 overflow-hidden px-5 pt-20 sm:px-14 lg:sticky lg:min-h-screen lg:grid-cols-2 lg:gap-16 lg:pt-0">
        <div className="relative z-10 w-full max-w-xl justify-self-center">
          <h2
            data-reveal=""
            className="text-4xl leading-tight xl:text-5xl font-semibold"
          >
            O Kiga é seu.
            <br />
            Customize do seu jeito.
          </h2>
          <p data-reveal="" className="mt-6 text-lg text-foreground/70">
            Comece com um tema e ajuste cada cor, do fundo do diário ao botão de
            salvar. Experimente aqui e veja o site inteiro mudar.
          </p>

          <div data-reveal="" className="mt-8 grid grid-cols-2 gap-2.5">
            {theme.options.map(({ name, swatches, selected }) => (
              <button
                key={name}
                type="button"
                aria-pressed={selected}
                onClick={() => theme.selectTheme(name)}
                className="flex cursor-pointer items-center gap-2 rounded-xl sm:gap-3 border border-border bg-card px-3 py-3.5 text-left text-sm font-medium sm:px-4 sm:text-base hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span aria-hidden="true" className="flex -space-x-1.5">
                  {swatches.map((color) => (
                    <span
                      key={color}
                      className="size-5 rounded-full border border-foreground/20"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </span>
                {name}
                {selected && (
                  <Check aria-hidden="true" className="ml-auto size-4" />
                )}
              </button>
            ))}
          </div>

          <div data-reveal="" className="mt-6 flex items-center gap-2.5">
            <Button
              variant="outline"
              size="md"
              aria-expanded={editing}
              onClick={() => setEditing((open) => !open)}
            >
              <SlidersHorizontal />
              Editar cores
            </Button>
          </div>

          {/* A altura fica reservada para o conteúdo não pular ao abrir */}
          <div className="mt-5 flex min-h-9 flex-wrap items-center gap-x-6 gap-y-3">
            {editing &&
              EDITABLE_COLORS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 text-sm text-foreground/70"
                >
                  <input
                    type="color"
                    value={theme.colors[key]}
                    onChange={(event) =>
                      theme.editColor(key, event.target.value)
                    }
                    className="size-8 cursor-pointer rounded-full border border-foreground/30 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-none [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch-wrapper]:p-0"
                  />
                  {label}
                </label>
              ))}
          </div>
        </div>

        <div
          ref={phonesRef}
          className="-mx-[14%] self-end will-change-transform"
        >
          <PhoneFan
            assetsUrl={assetsUrl}
            autoplay={fanOpen ? undefined : false}
            left={{ ...theme.leftScreen, text: NOTE_TEXT, mood: 2 }}
            center={{ ...theme.screen, text: NOTE_TEXT, mood: 2 }}
            right={{ ...theme.rightScreen, text: NOTE_TEXT, mood: 2 }}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 lg:h-52 bg-linear-to-t from-background via-background/80 to-transparent"
        />
      </div>
      {/* Scroll em que a seção fica presa, para dar tempo de brincar com os temas */}
      <div aria-hidden="true" className="hidden h-[60svh] lg:block" />
    </section>
  );
}
