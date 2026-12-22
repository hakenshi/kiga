import Link from "next/link";
import LandingHeader from "@/components/landing/header";
import WeekTimeline from "@/components/landing/week-timeline";
import { buttonVariants } from "@kiga/ui/components/button";

export default function HeroSection() {
  return (
    <>
      <LandingHeader />
      <section className="grid gap-x-16 gap-y-16 px-5 pt-5 pb-20 sm:px-14 lg:pb-40 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_460px]">
        <div>
        <h1 className="text-[clamp(2.5rem,5.22vw,6rem)] leading-none font-semibold text-balance">
          Saiba como seu paciente está entre uma sessão e outra
        </h1>
        <p className="mt-10 max-w-160 text-lg text-muted-foreground">
          Humor, pensamentos, atividades e medicação num painel só. Você não precisa esperar a
          consulta para descobrir como foi a semana.
        </p>
        <div className="mt-10 flex flex-wrap gap-6">
          <Link href="/signup" className={buttonVariants({ variant: "secondary" })}>
            Criar conta
          </Link>
          <a href="#acompanhamento" className={buttonVariants({ variant: "outline" })}>
            Ver o painel
          </a>
        </div>
        </div>
        <WeekTimeline />
      </section>
    </>
  );
}
