import { UserRound } from "lucide-react";
import Link from "next/link";
import RevealSection from "@/components/landing/reveal-section";
import { buttonVariants } from "@kiga/ui/components/button";

const FREE_PATIENTS = [1, 2, 3, 4, 5];

const PREPAID = [
  { price: "R$ 119,99", period: "por trimestre" },
  { price: "R$ 479,99", period: "por ano" },
];

export default function PricingSection() {
  return (
    <RevealSection
      id="precos"
      className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-14 lg:py-40"
    >
      <h2 data-reveal="" className="text-4xl leading-tight font-semibold sm:text-5xl lg:text-6xl">
        Comece de graça. <br className="hidden sm:block" />
        Pague só se a agenda crescer.
      </h2>
      <div
        data-reveal=""
        className="mt-14 grid rounded-[20px] border bg-card *:p-6 sm:*:p-10 lg:grid-cols-2"
      >
        <div className="border-b lg:border-r">
          <div aria-hidden="true" className="flex gap-1.5 sm:gap-2">
            {FREE_PATIENTS.map((patient) => (
              <span key={patient} className="grid size-10 place-items-center rounded-full bg-secondary">
                <UserRound className="size-4.5" />
              </span>
            ))}
          </div>
          <h3 className="mt-8 text-lg font-semibold">Até 5 pacientes</h3>
          <p className="mt-1 text-5xl font-semibold sm:text-6xl">Grátis</p>
          <p className="mt-5 text-[17px] text-muted-foreground">Sem prazo para acabar.</p>
        </div>
        <div className="border-b">
          <div aria-hidden="true" className="flex gap-1.5 sm:gap-2">
            {FREE_PATIENTS.map((patient) => (
              <span key={patient} className="grid size-10 place-items-center rounded-full bg-secondary">
                <UserRound className="size-4.5" />
              </span>
            ))}
            <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
              <UserRound className="size-4.5" />
            </span>
          </div>
          <h3 className="mt-8 text-lg font-semibold">6 pacientes ou mais</h3>
          <p className="mt-1 text-5xl font-semibold sm:text-6xl">
            R$ 50
            <span className="ml-3 text-lg font-medium text-muted-foreground">por mês</span>
          </p>
          <p className="mt-5 text-[17px] text-muted-foreground">
            O valor é um só, não importa quantos pacientes você atende.
          </p>
        </div>
        <div className="grid gap-x-20 gap-y-6 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-[1fr_auto_auto] lg:items-center">
          <div className="sm:col-span-2 lg:col-span-1">
            <h3 className="text-lg font-semibold">Pagando adiantado, 20% de desconto</h3>
            <p className="mt-1 text-[17px] text-muted-foreground">
              Sai por R$ 40 por mês nos dois casos.
            </p>
          </div>
          {PREPAID.map(({ price, period }) => (
            <p key={period} className="text-2xl font-semibold">
              {price}
              <span className="ml-2 text-base font-medium text-muted-foreground">{period}</span>
            </p>
          ))}
        </div>
      </div>
      <div
        data-reveal=""
        className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-6"
      >
      </div>
    </RevealSection>
  );
}
