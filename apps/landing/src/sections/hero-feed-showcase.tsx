import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Lock, MoveUpRight, SmartphoneIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { assetsUrl, env } from "@/env";
import HeroBackground from "@kiga/ui/components/hero-background";
import { useLandingTheme } from "@/sections/landing-theme";
import Phone, { type PhoneNote } from "@kiga/ui/threejs/phone";
import PhoneFeed from "@kiga/ui/threejs/phone-feed";
import type { FeedPost } from "@kiga/ui/threejs/phone-screen";
import { Button, buttonVariants } from "@kiga/ui/components/button";
import { ButtonGroup } from "@kiga/ui/components/button-group";

export interface DiaryNote extends Required<PhoneNote> {
  date: string;
}

interface HeroFeedShowcaseProps {
  notes: DiaryNote[];
}

export default function HeroFeedShowcase({ notes }: HeroFeedShowcaseProps) {
  const { screen, colors } = useLandingTheme();
  const rootRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const feedSectionRef = useRef<HTMLElement>(null);
  const heroPhoneRef = useRef<HTMLDivElement>(null);
  const feedPhoneRef = useRef<HTMLDivElement>(null);
  const heroTimelineRef = useRef<gsap.core.Timeline | null>(null);

  // As notas são guardadas pela posição em `notes`
  const currentNoteRef = useRef(0);
  const pendingPublishRef = useRef<number | null>(null);
  const savedNotesRef = useRef<number[]>([]);

  const [saveSignal, setSaveSignal] = useState(0);
  const [savedNotes, setSavedNotes] = useState<number[]>([]);
  const [feedReady, setFeedReady] = useState(false);
  const [heroLeft, setHeroLeft] = useState(false);

  const handlePhraseChange = useCallback((index: number) => {
    currentNoteRef.current = index;
  }, []);

  useEffect(() => {
    savedNotesRef.current = savedNotes;
  }, [savedNotes]);

  useGSAP(
    () => {
      const heroSection = heroSectionRef.current;
      const feedSection = feedSectionRef.current;
      const heroPhone = heroPhoneRef.current;
      const feedPhone = feedPhoneRef.current;
      if (!heroSection || !feedSection || !heroPhone || !feedPhone) return;

      const queueSave = () => {
        const note = currentNoteRef.current;
        const current = savedNotesRef.current;
        if (current.length < notes.length && current.includes(note)) return;

        pendingPublishRef.current = note;
        setSaveSignal((count) => count + 1);
      };

      const publishPendingPost = () => {
        const note = pendingPublishRef.current;
        if (note === null) return;
        pendingPublishRef.current = null;

        // Se a história recomeçou, o feed recomeça junto para as datas não ficarem fora de ordem
        const current = savedNotesRef.current;
        const next = note <= current[0] ? [note] : [note, ...current];
        savedNotesRef.current = next;
        setSavedNotes(next);
      };

      const resetIfAllPosted = () => {
        if (savedNotesRef.current.length >= notes.length) {
          savedNotesRef.current = [];
          pendingPublishRef.current = null;
          setSavedNotes([]);
          heroTimelineRef.current?.restart();
        }
      };

      // 1. Clique em Salvar: acontece uma vez, ao sair do topo
      ScrollTrigger.create({
        start: 60,
        end: "max",
        onEnter: () => {
          setHeroLeft(true);
          queueSave();
        },
        onLeaveBack: () => {
          setHeroLeft(false);
          pendingPublishRef.current = null;
          resetIfAllPosted();
        },
      });

      const media = gsap.matchMedia();

      // No celular as seções ficam empilhadas: a nota é publicada quando o feed aparece
      media.add("(width < 64rem)", () => {
        ScrollTrigger.create({
          trigger: feedPhone,
          start: "top 70%",
          onEnter: () => {
            publishPendingPost();
            setFeedReady(true);
          },
          onLeaveBack: () => setFeedReady(false),
        });
      });

      media.add("(width >= 64rem)", () => {
        // Celular do Feed começa fisicamente acima da borda superior da seção (sem fade)
        gsap.set(feedPhone, { yPercent: -100 });

        // 2. Hero: sobe um pouco (antecipação) e desce para fora da seção, atrelado ao scroll
        gsap
          .timeline({
            scrollTrigger: {
              start: 60,
              endTrigger: feedSection,
              end: "top 65%",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          })
          .to(heroPhone, { y: -56, duration: 0.2, ease: "sine.out" })
          .to(heroPhone, {
            y: () => heroSection.offsetHeight,
            duration: 0.8,
            ease: "sine.inOut",
          });

        // 3. Feed: entra enquanto o da Hero termina de sair e chega antes de a seção prender
        gsap
          .timeline({
            onComplete: () => setFeedReady(true),
            scrollTrigger: {
              trigger: feedSection,
              start: "top 80%",
              end: "top 15%",
              scrub: 0.6,
              onEnter: publishPendingPost,
              onLeaveBack: () => setFeedReady(false),
            },
          })
          .to(feedPhone, { yPercent: 0, duration: 1, ease: "sine.out" });
      });

      ScrollTrigger.refresh();
    },
    { dependencies: [notes.length], revertOnUpdate: true, scope: rootRef },
  );

  const feedPosts: FeedPost[] = savedNotes.map((saved, index) => {
    const { text, mood, date, time } = notes[saved];
    return {
      text,
      mood,
      time: index === 0 ? "Agora mesmo" : `${date} · ${time}`,
    };
  });

  return (
    <div ref={rootRef}>
      <section
        ref={heroSectionRef}
        className="relative overflow-hidden grid lg:grid-cols-2 lg:h-[calc(100svh-140px)] lg:min-h-[700px]"
      >
        <HeroBackground className="absolute inset-0" />
        <div className="relative z-10 px-5 sm:px-14 mt-5 justify-center lg:h-7/12 space-y-10">
          <h2 className="text-[clamp(2.5rem,11.5vw,5rem)] leading-none lg:text-6xl xl:text-8xl font-semibold">
            O diário offline
            <br />
            que respeita
            <br />
            sua privacidade
            <br />
          </h2>
          <ButtonGroup className="flex flex-wrap items-start gap-x-6 gap-y-3">
            <Button variant="secondary">
              <SmartphoneIcon />
              <p>Baixar aplicativo</p>
            </Button>
            <a
              className={buttonVariants({ variant: "outline" })}
              target="_blank"
              href={env.PRO_PAGE_URL}
            >
              <p>Sou profissional de saúde</p>
              <MoveUpRight size="20" />
            </a>
          </ButtonGroup>
        </div>
        <div
          ref={heroPhoneRef}
          className="relative z-10 min-w-0 pt-12 lg:pt-16 will-change-transform"
        >
          <Phone
            assetsUrl={assetsUrl}
            size="3xl"
            className="mx-auto w-full max-w-lg lg:mx-0 lg:w-192 lg:max-w-none"
            screen={screen}
            notes={notes}
            saveSignal={saveSignal}
            timelineRef={heroTimelineRef}
            autoplay={heroLeft ? false : undefined}
            onPhraseChange={handlePhraseChange}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-52 bg-linear-to-t from-background via-background/80 to-transparent"
        />
      </section>

      <div aria-hidden="true" className="h-20 bg-background lg:h-44" />

      <section ref={feedSectionRef} id="aplicativo">
        <div className="relative top-0 overflow-hidden grid grid-cols-1 gap-12 items-center px-5 sm:px-14 lg:sticky lg:min-h-screen lg:grid-cols-2 lg:gap-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden h-32 lg:block bg-linear-to-b from-background via-background/70 to-transparent"
          />
          <div
            ref={feedPhoneRef}
            className="relative z-10 order-last self-start justify-self-center lg:order-none lg:pt-16 will-change-transform"
          >
            <PhoneFeed
              assetsUrl={assetsUrl}
              size="xl"
              className="h-[min(956px,calc(100svh-6rem))] w-auto max-w-full"
              screen={{ ...colors, time: notes[savedNotes[0]]?.time }}
              posts={feedPosts}
              animateTop={savedNotes.length > 0}
              autoplay={feedReady}
            />
          </div>
          <div className="relative z-10 space-y-6 max-w-xl justify-self-center">
            <h2 className="text-4xl font-semibold leading-tight sm:text-5xl xl:text-6xl">
              Um feed que você já conhece. Só seu.
            </h2>
            <p className="text-lg text-foreground/70">
              Continue um pensamento, marque como você se sentiu ou guarde um
              momento pra reler depois.
            </p>
            <p className="inline-flex items-center gap-2 text-sm text-foreground/60">
              <Lock className="size-4" />
              Salvo só neste aparelho.
            </p>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-linear-to-t from-background via-background/80 to-transparent"
          />
        </div>
        {/* Scroll em que a seção fica presa, com o celular já no lugar */}
        <div aria-hidden="true" className="hidden h-[70svh] lg:block" />
      </section>
    </div>
  );
}
