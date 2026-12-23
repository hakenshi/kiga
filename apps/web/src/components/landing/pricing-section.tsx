import { UserRound } from "lucide-react";
import Link from "next/link";
import RevealSection from "@/components/landing/reveal-section";
import { Badge } from "@kiga/ui/components/badge";
import { buttonVariants } from "@kiga/ui/components/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@kiga/ui/components/tabs";

const FREE_PATIENTS = [1, 2, 3, 4, 5];

/** O valor riscado é o que o mesmo período custaria no plano mensal. */
const PLANS = [
  {
    id: "monthly",
    label: "Mensal",
    price: "R$ 50",
    period: "por mês",
    detail: "Cobrado todo mês.",
  },
  {
    id: "quarterly",
    label: "Trimestral",
    price: "R$ 119,99",
    period: "por trimestre",
    detail: "Sai por R$ 40 por mês.",
    promotion: { from: "R$ 150", discount: "20% off" },
  },
  {
    id: "annually",
    label: "Anual",
    price: "R$ 449,99",
    period: "por ano",
    detail: "Sai por R$ 37,50 por mês.",
    promotion: { from: "R$ 600", discount: "25% off" },
  },
];

/** O preço novo só entra depois que o antigo sai, uma linha de cada vez. */
const ENTER =
  "motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0";

export default function PricingSection() {
  return (
    <RevealSection
      id="precos"
      className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-14 lg:py-40"
    >
      <h2
        data-reveal=""
        className="text-4xl leading-tight font-semibold sm:text-5xl lg:text-6xl"
      >
        Comece de graça. <br className="hidden sm:block" />
        Pague só se a agenda crescer.
      </h2>
      <Tabs defaultValue="monthly" className="mt-14 gap-4">
        <TabsList
          data-reveal=""
          variant="filled"
          aria-label="Período de cobrança"
          className="flex bg-secondary sm:self-end"
        >
          {PLANS.map(({ id, label }) => (
            <TabsTrigger key={id} value={id} className="text-sm sm:px-6">
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div
          data-reveal=""
          className="grid rounded-[20px] border bg-card *:p-6 sm:*:p-10 lg:grid-cols-2"
        >
          <div className="border-b lg:border-r lg:border-b-0">
            <div aria-hidden="true" className="flex gap-1.5 sm:gap-2">
              {FREE_PATIENTS.map((patient) => (
                <span
                  key={patient}
                  className="grid size-10 place-items-center rounded-full bg-secondary"
                >
                  <UserRound className="size-4.5" />
                </span>
              ))}
            </div>
            <h3 className="mt-8 text-lg font-semibold">Até 5 pacientes</h3>
            <p className="mt-1 text-5xl font-semibold sm:text-6xl">Grátis</p>
            <p className="mt-5 text-[17px] text-muted-foreground">
              Sem prazo para acabar.
            </p>
          </div>
          <div>
            <div aria-hidden="true" className="flex gap-1.5 sm:gap-2">
              {FREE_PATIENTS.map((patient) => (
                <span
                  key={patient}
                  className="grid size-10 place-items-center rounded-full bg-secondary"
                >
                  <UserRound className="size-4.5" />
                </span>
              ))}
              <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
                <UserRound className="size-4.5" />
              </span>
            </div>
            <h3 className="mt-8 text-lg font-semibold">6 pacientes ou mais</h3>
            <div className="grid">
              {PLANS.map(({ id, price, period, detail, promotion }) => (
                <TabsContent
                  key={id}
                  value={id}
                  keepMounted
                  className="[grid-area:1/1] data-hidden:opacity-0 motion-safe:transition-[opacity,display] motion-safe:transition-discrete motion-safe:duration-150"
                >
                  <p
                    className={`mt-1 text-5xl font-semibold sm:text-6xl ${ENTER} delay-150`}
                  >
                    {price}
                  </p>
                  <p
                    className={`mt-5 flex min-h-7 flex-wrap items-center gap-x-2.5 gap-y-2 text-[17px] font-medium ${ENTER} delay-250`}
                  >
                    {promotion && (
                      <s className="text-muted-foreground">
                        <span className="sr-only">De </span>
                        {promotion.from}
                      </s>
                    )}
                    {period}
                    {promotion && (
                      <Badge size="xs" rounding="full" className="px-2.5">
                        {promotion.discount}
                      </Badge>
                    )}
                  </p>
                  <p
                    className={`mt-2 text-[17px] text-muted-foreground ${ENTER} delay-350`}
                  >
                    {detail}
                  </p>
                </TabsContent>
              ))}
            </div>
            <p className="mt-6 text-[17px] text-muted-foreground">
              O valor é um só, não importa quantos pacientes você atende.
            </p>
          </div>
        </div>
      </Tabs>
      <div
        data-reveal=""
        className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-6"
      ></div>
    </RevealSection>
  );
}
