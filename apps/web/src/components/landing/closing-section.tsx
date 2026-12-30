import Image from "next/image";
import Link from "next/link";
import RevealSection from "@/components/landing/reveal-section";
import { assetsUrl } from "@/lib/env";
import { buttonVariants } from "@kiga/ui/components/button";

export default function ClosingSection() {
  return (
    <RevealSection
      stagger={0.12}
      className="relative isolate h-160 overflow-hidden border-t px-5 pt-20 text-center sm:px-14 lg:h-252.5 lg:pt-30"
    >
      {/* Foto de Maximilian Bungart, no Unsplash */}
      <div className="absolute inset-x-0 top-40 bottom-0 -z-10 lg:top-24">
        <Image
          src={`${assetsUrl}/pro-sala.webp`}
          alt=""
          unoptimized
          fill
          className="object-cover"
        />
      </div>
      <h2
        data-reveal=""
        className="text-[clamp(2.5rem,6.2vw,6rem)] leading-none font-semibold tracking-tight"
      >
        Acompanhe seu primeiro <br className="hidden sm:block" />
        paciente no Kiga Pro
      </h2>
      <div data-reveal="" className="mt-10 flex justify-center gap-3">
        <Link href="/signup" className={buttonVariants()}>
          Criar conta
        </Link>
        <Link href="/signin" className={buttonVariants({ variant: "ghost" })}>
          Entrar
        </Link>
      </div>
    </RevealSection>
  );
}
