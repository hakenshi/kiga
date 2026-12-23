import {
  House,
  ListChecks,
  NotebookPen,
  Pill,
  Search,
  UserRound,
  UsersRound,
} from "lucide-react";
import ActivityProgress from "@/components/landing/activity-progress";
import MedicationWeek from "@/components/landing/medication-week";
import MoodMap from "@/components/landing/mood-map";
import { MOODS } from "@/components/landing/moods";
import { cn } from "@kiga/ui/lib/utils";

const MENU = [
  { label: "Início", Icon: House, active: false },
  { label: "Pacientes", Icon: UsersRound, active: true },
  { label: "Atividades", Icon: ListChecks, active: false },
  { label: "Medicação", Icon: Pill, active: false },
  { label: "Anotações", Icon: NotebookPen, active: false },
];

const PERIODS = [
  { label: "3 meses", active: false },
  { label: "6 meses", active: false },
  { label: "1 ano", active: true },
];

const NOTES = [
  {
    time: "22:24",
    mood: 2,
    text: "Consegui dizer pra minha mãe que não ia no domingo. Mesmo assim, desliguei o telefone com culpa.",
  },
  {
    time: "13:30",
    mood: 3,
    text: "Ensaiei a ligação no almoço. Ainda não liguei.",
  },
  {
    time: "08:12",
    mood: 4,
    text: "Acordei com vontade de resolver isso hoje.",
  },
];

export default function DashboardPreview() {
  return (
    <div
      role="img"
      aria-label="Painel do Kiga Pro com o mapa de humor do último ano, os registros do dia, a atividade da semana e a medicação de um paciente"
      className="flex overflow-hidden rounded-[20px] border bg-card"
    >
      <div className="hidden w-57 shrink-0 flex-col gap-1 border-r bg-background px-4 py-6.5 lg:flex">
        <div className="flex items-center gap-2 pb-4.5 pl-2.5">
          <span className="text-[26px] leading-tight font-bold tracking-tighter">
            kiga
          </span>
          <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
            Pro
          </span>
        </div>
        <div className="mb-3 flex h-10.5 items-center gap-2 rounded-xl border bg-card pr-2 pl-3 text-sm font-medium text-muted-foreground">
          <Search className="size-4" />
          <span className="flex-1">Buscar</span>
          <span className="rounded-md border px-2 py-0.5 text-xs font-semibold">
            /
          </span>
        </div>
        {MENU.map(({ label, Icon, active }) => (
          <div
            key={label}
            className={cn(
              "flex h-10.5 items-center gap-2.75 rounded-xl px-3 text-sm",
              active
                ? "bg-secondary font-semibold"
                : "font-medium text-muted-foreground",
            )}
          >
            <Icon className="size-4.25" />
            {label}
          </div>
        ))}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-6 p-5 sm:px-9 sm:py-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10.5 place-items-center rounded-full bg-secondary">
              <UserRound className="size-4.75" />
            </span>
            <div>
              <p className="text-xl leading-snug font-bold tracking-tight">
                Paciente
              </p>
              <p className="text-[13px] text-muted-foreground">
                Última sessão em 11 de dezembro
              </p>
            </div>
          </div>
          <div className="flex rounded-xl bg-secondary p-1 text-[13px] font-semibold">
            {PERIODS.map(({ label, active }) => (
              <span
                key={label}
                className={cn(
                  "flex h-8 items-center rounded-[9px] px-3.25",
                  active ? "bg-accent" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-x-9 gap-y-6 xl:grid-cols-[1fr_310px]">
          <div className="min-w-0 xl:col-span-2">
            <MoodMap />
          </div>

          <div className="border-t pt-5.5">
            <div className="mb-3.5 flex items-center justify-between">
              <p className="text-[17px] font-bold tracking-tight">
                Sexta, 18 de dezembro
              </p>
              <p className="text-[13px] font-medium text-muted-foreground">
                3 registros
              </p>
            </div>
            {NOTES.map(({ time, mood, text }) => (
              <div
                key={time}
                className="group relative flex gap-3.5 pb-6 last:pb-0"
              >
                <span className="absolute top-3 -bottom-2 left-1.25 w-0.5 bg-accent group-last:hidden" />
                <span
                  className="relative mt-1 size-3 shrink-0 rounded-full"
                  style={{ background: MOODS[mood].color }}
                />
                <span className="w-9 shrink-0 text-[13px] leading-5.5 font-medium text-muted-foreground">
                  {time}
                </span>
                <p className="max-w-104 flex-1 text-[15px] leading-5.5 font-medium">
                  {text}
                </p>
                <span className="ml-auto text-[13px] leading-5.5 font-medium text-muted-foreground">
                  {MOODS[mood].label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-5 xl:border-t xl:pt-5.5">
            <div className="flex flex-col gap-2.5">
              <p className="text-[17px] font-bold tracking-tight">
                Atividade da semana
              </p>
              <p className="text-[15px] font-medium">
                Perceber quando digo sim
              </p>
              <ActivityProgress label="2 de 3" />
            </div>
            <div className="flex flex-col gap-2.5">
              <p className="text-[17px] font-bold tracking-tight">Medicação</p>
              <MedicationWeek dayClassName="size-8" />
              <p className="text-[13px] font-medium text-muted-foreground">
                Informou 1 esquecimento, na terça
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
