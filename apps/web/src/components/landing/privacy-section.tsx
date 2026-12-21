"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Code2 } from "lucide-react";
import { useEffect, useRef } from "react";
import Padlock from "@/components/threejs/padlock";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Link from "next/link";

const GHOST_LINES = [
  "silêncio   reunião   alívio   motosserra   coragem   respirar   memória   calma   pensamento   hoje",
  "orgulho   vento   dúvida   recomeço   poder   espera   sentir   segredo   leveza   fome",
  "ansiedade   pausa   abraço   cansaço   vitória   medo   rotina   clareza   noite   verdade",
  "desabafo   saudade   tempo   escolhas   morte   passos   força   mudança   lembrança   presença",
  "conversa   sonho   escuta   guerra   limite   esperança   cuidado   voz   foco   descanso",
  "vulnerável   grato   sincero   inteiro   aberto   seguro   livre   atento   presente   vivo",
  "manhã   controle   caderno   folha   respiro   calmaria   abrigo   história   sentido   sempre",
];

export default function PrivacySection() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const padlockWrapRef = useRef<HTMLDivElement>(null);
  const padlockFloatRef = useRef<HTMLDivElement>(null);
  const ghostTextRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const padlockTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const track = trackRef.current;
    const stage = stageRef.current;
    const padlockWrap = padlockWrapRef.current;
    const padlockFloat = padlockFloatRef.current;
    const ghostText = ghostTextRef.current;
    const content = contentRef.current;
    if (!track || !stage || !padlockWrap || !padlockFloat || !ghostText || !content) return;

    const ctx = gsap.context(() => {
      const revealItems = content.querySelectorAll<HTMLElement>("[data-reveal]");

      gsap.set(stage, { y: 88 });
      gsap.set(padlockWrap, { y: 72, scale: 0.88, autoAlpha: 0 });
      gsap.set(revealItems, { y: 24, autoAlpha: 0 });

      // 1. Entrada do cadeado atrelada ao scroll (top 90% -> top top)
      gsap
        .timeline({
          scrollTrigger: {
            trigger: track,
            start: "top 90%",
            end: "top top",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })
        .to(
          padlockWrap,
          { y: 0, scale: 1, autoAlpha: 1, duration: 1, ease: "power2.out" },
          0,
        );

      // 2. Abertura do cadeado em 180° + linhas de palavras entrando da direita/esquerda + reveal no scroll
      const lock = { progress: 0 };

      const unlockTl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
      });

      unlockTl
        .addLabel("unlock", 0)
        .to(
          lock,
          {
            progress: 1,
            duration: 0.58,
            ease: "sine.inOut",
            onUpdate: () => {
              const mapped = gsap.utils.mapRange(0, 1, 0.1, 0.43, lock.progress);
              padlockTlRef.current?.progress(mapped);
            },
          },
          "unlock",
        )
        .to(
          padlockFloat,
          { y: -8, scale: 1.03, duration: 0.58, ease: "sine.inOut" },
          "unlock",
        )
        .fromTo(
          "[data-ghost-line]",
          {
            xPercent: (i: number) => (i % 2 === 0 ? 100 : -100),
            autoAlpha: 0,
          },
          {
            xPercent: 0,
            autoAlpha: 1,
            duration: 0.42,
            stagger: 0.04,
            ease: "power2.out",
          },
          "unlock",
        )
        .addLabel("reveal", 0.58)
        .to(stage, { y: 0, duration: 0.26, ease: "power2.inOut" }, "reveal")
        .to(
          revealItems,
          { y: 0, autoAlpha: 1, duration: 0.22, stagger: 0.05, ease: "power2.out" },
          "reveal+=0.06",
        )
        .to({}, { duration: 0.12 });
    }, trackRef);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={trackRef}
      id="privacidade"
      className="relative h-[280vh] bg-black text-white"
    >
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden px-6">
        <div ref={stageRef} className="relative z-10 flex w-full flex-col items-center will-change-transform">
          {/* Palco do cadeado + faixa de palavras atrás dele */}
          <div className="relative flex w-full max-w-5xl items-center justify-center overflow-hidden py-8">
            <div
              ref={ghostTextRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2.5 overflow-hidden text-center text-xl font-medium leading-snug text-white/30 blur-[1.5px] select-none md:text-3xl"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)",
              }}
            >
              {GHOST_LINES.map((line, i) => (
                <p
                  key={i}
                  data-ghost-line=""
                  className="w-full whitespace-pre will-change-transform"
                >
                  {line}
                </p>
              ))}
            </div>

            <div ref={padlockWrapRef} className="relative z-10 will-change-transform">
              <div ref={padlockFloatRef} className="will-change-transform">
                <Padlock
                  size="lg"
                  angle={180}
                  color="white"
                  opacity={.7}
                  roughness={.1}
                  autoplay={false}
                  timelineRef={padlockTlRef}
                />
              </div>
            </div>
          </div>

          {/* Conteúdo revelado quando o cadeado abre */}
          <div
            ref={contentRef}
            className="relative z-10 mt-2 flex w-full max-w-xl flex-col items-center px-6 text-center"
          >
            <h2
              data-reveal=""
              className="text-4xl font-medium tracking-tight leading-[1.08] md:text-6xl will-change-transform"
            >
              O que você escreve
              <br />
              fica no seu celular.
            </h2>

            <p
              data-reveal=""
              className="mt-5 max-w-md text-sm leading-relaxed text-white/65 md:text-base will-change-transform"
            >
              O Kiga funciona offline. Por padrão, a gente não recebe uma cópia do seu diário.
            </p>

            <Link
              data-reveal=""
              href="https://github.com/hakenshi/kiga"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-white/80 transition-colors hover:text-white md:text-sm will-change-transform"
            >
              <Code2 className="size-4 text-white/60" />
              <span>github.com/hakenshi/kiga</span>
              <ArrowUpRight className="size-3.5 text-white/60" />
            </Link>

            <div
              data-reveal=""
              className="mt-7 w-full max-w-md border-y border-white/15 text-left will-change-transform"
            >
              <Accordion>
                <AccordionItem value="backup-sharing" className="border-white/15">
                  <AccordionTrigger className="cursor-pointer py-4 text-sm font-medium text-white/90 hover:text-white hover:no-underline">
                    Backup e compartilhamento: o que vem por aí?
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm leading-relaxed text-white/60">
                    Seus registros continuam offline por padrão. Em breve você poderá exportar
                    backups criptografados ou compartilhar anotações específicas com seu
                    profissional de saúde somente quando escolher.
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
