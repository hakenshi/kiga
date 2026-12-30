import Image from "next/image";
import DashboardPreview from "@/components/landing/dashboard-preview";
import RevealSection from "@/components/landing/reveal-section";
import { assetsUrl } from "@/lib/env";

export default function TrackingSection() {
  return (
    <RevealSection
      id="acompanhamento"
      start="top 45%"
      className="relative isolate px-5 pt-20 pb-24 sm:px-0 lg:pt-40 lg:pb-47"
    >
      <Image
        src={`${assetsUrl}/pro-fundo-abertura.webp`}
        alt=""
        unoptimized
        preload
        fill
        className="-z-10 object-cover object-bottom"
      />
      <div className="mx-auto max-w-7xl sm:px-14">
        <h2
          data-reveal=""
          className="text-4xl leading-tight font-semibold sm:text-5xl lg:text-6xl"
        >
          Veja o ano inteiro. <br className="hidden sm:block" />
          Abra o dia que chamou atenção.
        </h2>
        <div data-reveal="" className="mt-14">
          <DashboardPreview />
        </div>
      </div>
    </RevealSection>
  );
}
