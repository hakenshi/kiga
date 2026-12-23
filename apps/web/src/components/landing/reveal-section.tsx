"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ComponentProps } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface RevealSectionProps extends ComponentProps<"section"> {
  stagger?: number;
  start?: string;
}

/** Ao chegar na tela, ganha `data-revealed` e faz surgir em ordem tudo o que tiver `data-reveal`. */
export default function RevealSection({
  stagger = 0.08,
  start = "top 65%",
  ...props
}: RevealSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-reveal]", {
          y: 24,
          autoAlpha: 0,
          duration: 0.7,
          stagger,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start,
            once: true,
            onEnter: () =>
              sectionRef.current?.setAttribute("data-revealed", ""),
          },
        });
      });
    },
    { scope: sectionRef },
  );

  return <section ref={sectionRef} {...props} />;
}
