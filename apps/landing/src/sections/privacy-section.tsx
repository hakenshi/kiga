import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Code2 } from "lucide-react";
import { useRef } from "react";
import { assetsUrl } from "@/env";
import { useLandingTheme } from "@/sections/landing-theme";
import Padlock from "@kiga/ui/threejs/padlock";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@kiga/ui/components/accordion";

const GHOST_LINES = [
  "silêncio   reunião   alívio   motosserra   coragem   respirar   memória   calma   pensamento   hoje",
  "orgulho   vento   dúvida   recomeço   poder   espera   sentir   segredo   leveza   fome",
  "ansiedade   pausa   abraço   cansaço   vitória   medo   rotina   clareza   noite   verdade",
  "desabafo   saudade   tempo   escolhas   morte   passos   força   mudança   lembrança   presença",
  "conversa   sonho   escuta   guerra   limite   esperança   cuidado   voz   foco   descanso",
  "vulnerável   grato   sincero   inteiro   aberto   seguro   livre   atento   presente   vivo",
  "manhã   controle   caderno   folha   respiro   calmaria   abrigo   história   sentido   sempre",
];

/** Trecho da timeline do Padlock em que a haste vai de aberta a trancada. */
const OPEN = 0.57;
const CLOSED = 0.93;

export default function PrivacySection() {
  const { colors } = useLandingTheme();
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const padlockWrapRef = useRef<HTMLDivElement>(null);
  const padlockFloatRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const padlockTlRef = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const track = trackRef.current;
      const stage = stageRef.current;
      const padlockWrap = padlockWrapRef.current;
      const padlockFloat = padlockFloatRef.current;
      const words = wordsRef.current;
      const content = contentRef.current;
      if (
        !track ||
        !stage ||
        !padlockWrap ||
        !padlockFloat ||
        !words ||
        !content
      )
        return;

      const fall = { away: 1, minAway: 0 };

      const revealItems =
        content.querySelectorAll<HTMLElement>("[data-reveal]");

      // 1. As palavras passam o tempo todo, sem depender do scroll
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils
          .toArray<HTMLElement>("[data-ghost-line]", track)
          .forEach((line, i) => {
            const toLeft = i % 2 === 0;
            gsap.fromTo(
              line,
              { xPercent: toLeft ? 0 : -50 },
              {
                xPercent: toLeft ? -50 : 0,
                duration: 70 + ((i * 17) % 40),
                ease: "none",
                repeat: -1,
                scrollTrigger: {
                  trigger: track,
                  start: "top bottom",
                  end: "bottom top",
                  toggleActions: "play pause resume pause",
                },
              },
            );
          });
      });

      // 2. Enquanto a seção sobe, as palavras surgem linha por linha
      gsap
        .timeline({
          scrollTrigger: {
            trigger: track,
            start: "top 80%",
            end: "top top",
            scrub: 0.6,
          },
        })
        .fromTo(
          "[data-ghost-row]",
          { autoAlpha: 0, x: (i: number) => (i % 2 === 0 ? 160 : -160) },
          {
            autoAlpha: 1,
            x: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: "sine.out",
          },
        );

      // 3. O cadeado cai do topo já aberto e, na volta, sai por onde entrou. O gesto não segue o
      // scroll: se seguisse, quem parasse no meio dele veria só um pedaço pendurado na borda.
      // `away` é a distância do lugar (1 = fora da tela). Na volta, `minAway` acelera a saída
      // conforme o scroll, para ela terminar antes de a seção anterior aparecer
      const placePadlock = () => {
        const away = Math.max(fall.away, fall.minAway);
        gsap.set(padlockWrap, {
          y: -away * (window.innerHeight / 2 + padlockWrap.offsetHeight),
          rotation: -16 * away,
          scale: 1 + 0.25 * away,
          autoAlpha: away < 1 ? 1 : 0,
        });
      };

      const dropPadlock = () => {
        fall.away = Math.max(fall.away, fall.minAway);
        fall.minAway = 0;
        gsap.to(fall, {
          away: 0,
          duration: 0.9,
          ease: "power3.out",
          overwrite: true,
          onUpdate: placePadlock,
        });
      };

      ScrollTrigger.create({
        trigger: track,
        start: () => `top+=${window.innerHeight * 0.3} top`,
        onEnter: dropPadlock,
      });

      // A saída começa antes do ponto da queda, para dar tempo de ela ser vista
      ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: () => `+=${window.innerHeight * 0.45}`,
        onLeave: dropPadlock,
        onEnterBack: () => {
          gsap.to(fall, {
            away: 1,
            duration: 0.5,
            ease: "power1.in",
            overwrite: true,
            onUpdate: placePadlock,
          });
        },
        onUpdate: ({ progress, direction }) => {
          if (direction > 0) return;
          fall.minAway = Math.max(fall.minAway, 1 - progress / 0.4);
          placePadlock();
        },
        onRefresh: placePadlock,
      });

      // 4. Com o scroll, ele tranca no centro e dá lugar ao texto
      const lock = { progress: OPEN };
      gsap.set(revealItems, { y: 24, autoAlpha: 0 });

      gsap
        .timeline({
          onUpdate: () => {
            padlockTlRef.current?.progress(lock.progress);
          },
          scrollTrigger: {
            trigger: track,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        })
        // O easing da haste já está na timeline do Padlock
        .to(lock, { progress: CLOSED, duration: 0.24, ease: "none" }, 0.24)
        .addLabel("locked", 0.46)
        .to(
          padlockFloat,
          { y: 10, scale: 0.97, duration: 0.03, ease: "power2.out" },
          "locked-=0.02",
        )
        .to(
          padlockFloat,
          { y: 0, scale: 1, duration: 0.07, ease: "sine.inOut" },
          "locked+=0.01",
        )
        .to(
          words,
          {
            opacity: 0.35,
            filter: "blur(3px)",
            duration: 0.14,
            ease: "sine.inOut",
          },
          "locked-=0.02",
        )
        // Até trancar, o palco fica deslocado para o cadeado ocupar o centro da tela
        .fromTo(
          stage,
          { y: () => content.offsetHeight / 2 },
          { y: 0, duration: 0.2, ease: "sine.inOut", immediateRender: true },
          "locked+=0.06",
        )
        .to(
          revealItems,
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.16,
            stagger: 0.04,
            ease: "power2.out",
          },
          "locked+=0.14",
        )
        .to({}, { duration: 0.1 });

      ScrollTrigger.refresh();
      return () => gsap.killTweensOf(fall);
    },
    { scope: trackRef },
  );

  return (
    <section
      ref={trackRef}
      id="privacidade"
      className="relative h-[280vh] bg-background text-foreground"
    >
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden px-6">
        {/* Palavras ocupando a seção inteira, atrás do cadeado e do texto */}
        <div
          ref={wordsRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col justify-around text-[8vh] font-medium leading-none text-foreground/30 select-none"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          }}
        >
          {GHOST_LINES.map((line) => (
            <div key={line} data-ghost-row="">
              {/* Duas cópias: ao andar metade da largura, o loop recomeça sem emenda */}
              <p
                data-ghost-line=""
                className="w-max whitespace-pre will-change-transform"
              >
                {`${line}   `.repeat(2)}
              </p>
            </div>
          ))}
        </div>

        <div
          ref={stageRef}
          className="relative z-10 flex w-full flex-col items-center will-change-transform"
        >
          <div className="flex justify-center py-4 md:py-8">
            <div
              ref={padlockWrapRef}
              className="relative z-10 will-change-transform"
            >
              <div ref={padlockFloatRef} className="will-change-transform">
                <Padlock
                  assetsUrl={assetsUrl}
                  size="lg"
                  className="w-64 md:w-96"
                  angle={180}
                  color={colors.primary}
                  autoplay={false}
                  timelineRef={padlockTlRef}
                />
              </div>
            </div>
          </div>

          {/* Conteúdo revelado quando o cadeado abre */}
          <div
            ref={contentRef}
            className="relative z-10 mt-2 flex w-full max-w-xl flex-col items-center md:px-6 text-center"
          >
            <h2
              data-reveal=""
              className="text-3xl font-medium sm:text-4xl tracking-tight leading-[1.08] md:text-6xl will-change-transform"
            >
              O que você escreve
              <br />
              fica no seu celular.
            </h2>

            <p
              data-reveal=""
              className="mt-5 max-w-md text-sm leading-relaxed text-foreground/65 md:text-base will-change-transform"
            >
              O Kiga funciona offline. Por padrão, a gente não recebe uma cópia
              do seu diário.
            </p>

            <a
              data-reveal=""
              href="https://github.com/hakenshi/kiga"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-foreground/80 transition-colors hover:text-foreground md:text-sm will-change-transform"
            >
              <Code2 className="size-4 text-foreground/60" />
              <span>github.com/hakenshi/kiga</span>
              <ArrowUpRight className="size-3.5 text-foreground/60" />
            </a>

            <div
              data-reveal=""
              className="mt-7 w-full max-w-md border-y border-foreground/15 text-left will-change-transform"
            >
              <Accordion>
                <AccordionItem
                  value="backup-sharing"
                  className="border-foreground/15"
                >
                  <AccordionTrigger className="cursor-pointer py-4 text-sm font-medium text-foreground/90 hover:text-foreground hover:no-underline">
                    Backup e compartilhamento: o que vem por aí?
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm leading-relaxed text-foreground/60">
                    Seus registros continuam offline por padrão. Em breve você
                    poderá exportar backups criptografados ou compartilhar
                    anotações específicas com seu profissional de saúde somente
                    quando escolher.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
