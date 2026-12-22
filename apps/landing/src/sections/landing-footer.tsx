import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ArrowUpRight, Download } from "lucide-react";
import logo from "@kiga/ui/assets/kiga-logo.svg";
import { useRef } from "react";
import { useLandingTheme } from "@/sections/landing-theme";
import Diary from "@kiga/ui/threejs/diary";
import { Button, buttonVariants } from "@kiga/ui/components/button";

export default function LandingFooter() {
  const { colors } = useLandingTheme();
  const footerRef = useRef<HTMLElement>(null);
  const diaryRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap
        .timeline({
          scrollTrigger: { trigger: footerRef.current, start: "top 45%", once: true },
        })
        .from("[data-reveal]", {
          y: 32,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
        })
        .from(
          diaryRef.current,
          { yPercent: 14, scale: 0.94, autoAlpha: 0, duration: 1.4, ease: "power3.out" },
          0.2,
        );
    },
    { scope: footerRef },
  );

  return (
    <footer
      ref={footerRef}
      className="flex h-svh min-h-[720px] flex-col overflow-hidden border-t border-border px-14"
    >
      <div className="flex flex-col items-center pt-[12vh] text-center">
        <h2 data-reveal="" className="text-8xl font-semibold tracking-tight">
          A primeira página é sua.
        </h2>
        <div data-reveal="" className="mt-10 flex items-center gap-3">
          <Button>
            <Download />
            Baixar o Kiga
          </Button>
          <a className={buttonVariants({ variant: "ghost" })} href="/medicine">
            Kiga Pro
            <ArrowUpRight />
          </a>
        </div>
      </div>

      <div ref={diaryRef} className="flex min-h-0 flex-1 justify-center pb-6 will-change-transform">
        <Diary className="h-full w-auto max-w-full" color={colors.primary} />
      </div>

      <div className="grid grid-cols-3 items-center border-t border-border py-7 text-sm">
        <span
          role="img"
          aria-label="Kiga"
          className="block size-8 bg-primary"
          style={{ mask: `url("${logo}") left center / contain no-repeat` }}
        />
        <nav aria-label="Rodapé" className="flex justify-center gap-8 font-medium">
          <a href="#aplicativo">O aplicativo</a>
          <a href="#privacidade">Privacidade</a>
          <a href="#temas">Temas</a>
          <a href="#duvidas">Dúvidas</a>
        </nav>
        <span className="text-right text-foreground/60">© 2026 Kiga</span>
      </div>
    </footer>
  );
}
