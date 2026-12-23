import { Check, Stethoscope, UserRound } from "lucide-react";
import ActivityProgress from "@/components/landing/activity-progress";
import MedicationWeek from "@/components/landing/medication-week";
import RevealSection from "@/components/landing/reveal-section";

export default function ToolsSection() {
  return (
    <RevealSection
      id="ferramentas"
      className="relative isolate overflow-hidden px-5 py-20 sm:px-0 lg:py-40"
    >
      <div
        aria-hidden="true"
        className="absolute top-5 left-1/2 -z-10 h-210 w-325 -translate-x-245 bg-[radial-gradient(closest-side,#ffffff17,transparent)]"
      />
      <div className="mx-auto max-w-7xl sm:px-14">
        <h2
          data-reveal=""
          className="text-4xl leading-tight font-semibold sm:text-5xl lg:text-6xl"
        >
          Combine a tarefa hoje. <br className="hidden sm:block" />
          Acompanhe até a próxima sessão.
        </h2>
        <div className="mt-14 grid gap-6 *:rounded-[20px] *:border *:bg-card lg:grid-cols-[688fr_488fr]">
          <article data-reveal="" className="p-6 sm:p-10 lg:row-span-2">
            <h3 className="text-[28px] leading-tight font-bold tracking-tight">
              Atividades
            </h3>
            <p className="mt-2 text-[17px] leading-normal text-muted-foreground">
              Você propõe, o paciente responde ao longo da semana e você comenta
              cada resposta.
            </p>
            <div className="mt-5.5 flex flex-col gap-3.5 border-t pt-6">
              <h4 className="text-xl font-bold tracking-tight">
                Perceber quando digo sim
              </h4>
              <ActivityProgress label="2 de 3 registros" />
              <div className="mt-2 flex gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary">
                  <UserRound className="size-4.5" />
                </span>
                <div>
                  <p className="text-[15px] font-semibold">
                    Paciente
                    <span className="ml-2 text-[13px] font-normal text-muted-foreground">
                      Segunda às 17:12
                    </span>
                  </p>
                  <p className="font-medium">
                    Aceitei cobrir o turno de uma colega sem olhar meus planos.
                  </p>
                </div>
              </div>
              <div className="mt-2 flex gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Stethoscope className="size-4.5" />
                </span>
                <div>
                  <p className="text-[15px] font-semibold">
                    Você
                    <span className="ml-2 text-[13px] font-normal text-muted-foreground">
                      Terça às 08:55
                    </span>
                  </p>
                  <p className="font-medium">
                    O que você gostaria de ter dito naquele momento?
                  </p>
                </div>
              </div>
            </div>
          </article>

          <article data-reveal="" className="p-6 sm:p-8">
            <h3 className="text-2xl font-bold tracking-tight">Medicação</h3>
            <p className="mt-2 mb-6 text-muted-foreground">
              Veja quando o paciente informou que esqueceu.
            </p>
            <MedicationWeek dayClassName="size-9 text-base sm:size-10.5" />
          </article>

          <article data-reveal="" className="p-6 sm:p-8">
            <h3 className="text-2xl font-bold tracking-tight">Anotações</h3>
            <p className="mt-2 mb-6 text-muted-foreground">
              Só você lê. Marque o que quer retomar.
            </p>
            <ul className="flex flex-col gap-3 font-medium">
              <li className="flex items-center gap-3">
                <span className="grid size-5.5 shrink-0 place-items-center rounded-[7px] bg-primary text-primary-foreground">
                  <Check className="size-3.5" />
                </span>
                Retomar a ligação com a mãe
              </li>
              <li className="flex items-center gap-3">
                <span className="size-5.5 shrink-0 rounded-[7px] border-[1.5px] border-muted-foreground" />
                Perguntar sobre o turno no trabalho
              </li>
            </ul>
          </article>
        </div>
      </div>
    </RevealSection>
  );
}
