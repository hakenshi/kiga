"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Lock, MoveUpRight, SmartphoneIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Phone from "@/components/threejs/phone";
import PhoneFeed from "@/components/threejs/phone-feed";
import type { FeedPost } from "@/components/threejs/phone-screen";
import { Button, buttonVariants } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

interface HeroFeedShowcaseProps {
  texts: string[];
}

export default function HeroFeedShowcase({ texts }: HeroFeedShowcaseProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const feedSectionRef = useRef<HTMLElement>(null);
  const heroPhoneRef = useRef<HTMLDivElement>(null);
  const feedPhoneRef = useRef<HTMLDivElement>(null);
  const heroTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const completedPhraseRef = useRef<string | null>(null);
  const pendingPublishRef = useRef<string | null>(null);
  const savedTextsRef = useRef<string[]>([]);

  const [saveSignal, setSaveSignal] = useState(0);
  const [savedTexts, setSavedTexts] = useState<string[]>([]);
  const [feedReady, setFeedReady] = useState(false);

  const handlePhraseComplete = useCallback((phrase: string) => {
    completedPhraseRef.current = phrase;
  }, []);

  useEffect(() => {
    savedTextsRef.current = savedTexts;
  }, [savedTexts]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const heroSection = heroSectionRef.current;
    const feedSection = feedSectionRef.current;
    const heroPhone = heroPhoneRef.current;
    const feedPhone = feedPhoneRef.current;
    if (!heroSection || !feedSection || !heroPhone || !feedPhone) return;

    const queueSave = () => {
      const phrase = completedPhraseRef.current;
      if (!phrase) return;

      const current = savedTextsRef.current;
      if (current.length < texts.length && current.includes(phrase)) return;

      pendingPublishRef.current = phrase;
      completedPhraseRef.current = null;
      setSaveSignal((count) => count + 1);
    };

    const publishPendingPost = () => {
      const phrase = pendingPublishRef.current;
      if (!phrase) return;
      pendingPublishRef.current = null;

      const current = savedTextsRef.current;
      if (current.length >= texts.length) {
        savedTextsRef.current = [phrase];
        setSavedTexts([phrase]);
        return;
      }

      if (current.includes(phrase)) return;

      const next = [phrase, ...current];
      savedTextsRef.current = next;
      setSavedTexts(next);
    };

    const resetIfAllPosted = () => {
      if (savedTextsRef.current.length >= texts.length) {
        savedTextsRef.current = [];
        completedPhraseRef.current = null;
        pendingPublishRef.current = null;
        setSavedTexts([]);
        heroTimelineRef.current?.restart();
      }
    };

    const ctx = gsap.context(() => {
      // Celular do Feed começa fisicamente acima da borda superior da seção (sem fade)
      gsap.set(feedPhone, { yPercent: -120 });

      let heroExitDone = false;
      let inFeedSection = false;
      let pendingHeroReturn = false;

      // 2. Feed: celular desliza suavemente de cima para a posição final (sem fade)
      const feedEnter = gsap.timeline({
        paused: true,
        defaults: { overwrite: "auto" },
        onComplete: () => {
          if (inFeedSection) setFeedReady(true);
        },
        onReverseComplete: () => {
          if (pendingHeroReturn) {
            pendingHeroReturn = false;
            heroExit.reverse();
            resetIfAllPosted();
          }
        },
      });
      feedEnter.to(feedPhone, {
        yPercent: 0,
        duration: 1.15,
        ease: "power3.out",
      });

      // 1. Hero: sobe suavemente (antecipação + clique Salvar), segura um instante e desliza pra baixo
      const heroExit = gsap.timeline({
        paused: true,
        defaults: { overwrite: "auto" },
        onComplete: () => {
          heroExitDone = true;
          publishPendingPost();
          if (inFeedSection) feedEnter.play();
        },
      });
      heroExit
        .addLabel("lift", 0)
        .to(heroPhone, { y: -56, duration: 0.45, ease: "power2.out" }, "lift")
        .addLabel("drop", "+=0.22")
        .to(heroPhone, { y: 980, duration: 1.05, ease: "power3.inOut" }, "drop");

      ScrollTrigger.create({
        start: 60,
        end: "max",
        onEnter: () => {
          pendingHeroReturn = false;
          heroExitDone = false;
          queueSave();
          heroExit.play();
        },
        onLeaveBack: () => {
          heroExitDone = false;
          pendingPublishRef.current = null;
          if (feedEnter.progress() > 0) {
            pendingHeroReturn = true;
            setFeedReady(false);
            feedEnter.reverse();
          } else {
            heroExit.reverse();
            resetIfAllPosted();
          }
        },
      });

      ScrollTrigger.create({
        trigger: feedSection,
        start: "top 55%",
        onEnter: () => {
          inFeedSection = true;
          pendingHeroReturn = false;
          if (heroExitDone) feedEnter.play();
        },
        onLeaveBack: () => {
          inFeedSection = false;
          setFeedReady(false);
          feedEnter.reverse();
        },
      });
    }, rootRef);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [texts.length]);

  const feedPosts: FeedPost[] = savedTexts.map((text, index) => ({
    text,
    time: index === 0 ? "Agora mesmo" : "Hoje · 16:46",
  }));

  return (
    <div ref={rootRef}>
      <section
        ref={heroSectionRef}
        className="relative overflow-hidden grid grid-cols-2 h-[calc(100svh-140px)] min-h-[700px] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/hero-bg.svg')" }}
      >
        <div className="relative z-10 px-14 mt-5 justify-center h-7/12 space-y-10">
          <h2 className="text-8xl font-semibold">
            O diário offline
            <br />
            que respeita
            <br />
            sua privacidade
            <br />
          </h2>
          <ButtonGroup className="flex items-start gap-6">
            <Button variant="secondary">
              <SmartphoneIcon />
              <p>Baixar aplicativo</p>
            </Button>
            <Link className={buttonVariants({ variant: "outline" })} href="/medicine">
              <p>Sou profissional de saúde</p>
              <MoveUpRight size="20" />
            </Link>
          </ButtonGroup>
        </div>
        <div ref={heroPhoneRef} className="relative z-10 pt-16 will-change-transform">
          <Phone
            size="3xl"
            texts={texts}
            saveSignal={saveSignal}
            timelineRef={heroTimelineRef}
            onPhraseComplete={handlePhraseComplete}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-52 bg-linear-to-t from-black via-black/80 to-transparent"
        />
      </section>

      {/* Respiro entre seções para o celular descer da Hero e reaparecer no Feed */}
      <div aria-hidden="true" className="h-44 bg-black" />

      <section
        ref={feedSectionRef}
        className="relative overflow-hidden grid grid-cols-2 items-center min-h-screen px-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-32 bg-linear-to-b from-black via-black/70 to-transparent"
        />
        <div
          ref={feedPhoneRef}
          className="relative z-10 self-start justify-self-center pt-16 will-change-transform"
        >
          <PhoneFeed
            size="xl"
            posts={feedPosts}
            animateTop={savedTexts.length > 0}
            autoplay={feedReady}
          />
        </div>
        <div className="relative z-10 space-y-6 max-w-xl justify-self-center">
          <h2 className="text-6xl font-semibold leading-tight">
            Um feed que você já conhece. Só seu.
          </h2>
          <p className="text-lg text-white/70">
            Continue um pensamento, marque como você se sentiu ou guarde um momento pra reler depois.
          </p>
          <p className="inline-flex items-center gap-2 text-sm text-white/60">
            <Lock className="size-4" />
            Salvo só neste aparelho.
          </p>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 bg-linear-to-t from-black via-black/80 to-transparent"
        />
      </section>
    </div>
  );
}
