import { Check, Link as LinkIcon, Stethoscope, UserRound } from "lucide-react";
import Image from "next/image";
import type { PropsWithChildren, ReactNode } from "react";
import { MOODS } from "@/components/landing/moods";
import Phone from "@/components/landing/phone";
import QrCode from "@/components/landing/qr-code";
import RevealSection from "@/components/landing/reveal-section";
import { assetsUrl } from "@/lib/env";
import { cn } from "@kiga/ui/lib/utils";

/** Uma linha por dia da semana e uma coluna por semana. */
const FIRST_NOTES = [
  "000000000054",
  "000000000004",
  "000000000045",
  "000000000024",
  "000000000030",
  "000000000040",
];

interface StepProps extends PropsWithChildren {
  title: string;
  description: string;
  connector?: ReactNode;
}

function Step({ title, description, connector, children }: StepProps) {
  return (
    <li className="flex flex-col gap-8 xl:gap-9.5 xl:not-last:flex-auto">
      <div aria-hidden="true" className="flex flex-1 xl:h-120 xl:flex-none">
        <div data-reveal="" className="shrink-0 self-center">
          {children}
        </div>
        {connector}
      </div>
      <div data-reveal="" className="max-w-58">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1 text-[15px] leading-snug text-foreground/70">
          {description}
        </p>
      </div>
    </li>
  );
}

interface ConnectorProps {
  d: string;
  className: string;
}

/** Liga uma etapa à seguinte, por trás das peças. */
function Connector({ d, className }: ConnectorProps) {
  return (
    <div data-reveal="" className="relative -z-10 hidden flex-1 xl:block">
      <svg
        viewBox="0 0 88 130"
        className={cn(
          "absolute top-45 left-1/2 h-32.5 w-22 -translate-x-1/2 overflow-visible fill-none",
          className,
        )}
      >
        <path d={d} />
      </svg>
    </div>
  );
}

export default function ConnectSection() {
  return (
    <RevealSection
      stagger={0.15}
      id="conectar"
      className="relative isolate overflow-hidden px-5 py-20 sm:px-0 lg:py-40"
    >
      <Image
        src={`${assetsUrl}/pro-fundo-conexao.webp`}
        alt=""
        unoptimized
        fill
        className="-z-20 object-cover"
      />
      <div className="mx-auto max-w-7xl sm:px-14">
        <h2
          data-reveal=""
          className="text-4xl leading-tight font-semibold sm:text-5xl lg:text-6xl"
        >
          Conecte um paciente <br className="hidden sm:block" />
          por link ou QR code
        </h2>
        <ol className="mt-16 grid justify-items-center gap-x-10 gap-y-16 sm:grid-cols-2 xl:mt-20 xl:flex xl:gap-0">
          <Step
            title="Você mostra o código"
            description="Ou manda o link, se o paciente estiver longe."
            connector={
              <Connector
                d="M0 130H32A12 12 0 0 0 44 118V12A12 12 0 0 1 56 0H88"
                className="stroke-white/55 stroke-2"
              />
            }
          >
            <div className="flex w-66 flex-col gap-3 rounded-[20px] border bg-card p-4">
              <QrCode className="w-full rounded-xl bg-white" />
              <span className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
                <LinkIcon className="size-4.25" />
                Copiar link
              </span>
            </div>
          </Step>

          <Step
            title="O paciente lê"
            description="A câmera do celular reconhece o convite."
            connector={
              <Connector
                d="M0 0H32A12 12 0 0 1 44 12V118A12 12 0 0 0 56 130H88"
                className="stroke-white/85 stroke-2"
              />
            }
          >
            <Phone>
              <Image
                src={`${assetsUrl}/pro-camera-cinza.webp`}
                alt=""
                unoptimized
                fill
                className="object-cover"
              />
              <p className="absolute top-15.5 w-full text-center text-sm font-semibold">
                Aponte para o código
              </p>
              <svg
                viewBox="0 0 176 176"
                className="absolute top-33 left-5 size-44 fill-none stroke-white stroke-3"
              >
                <path d="M1.5 34V18A16.5 16.5 0 0 1 18 1.5H34M142 1.5H158A16.5 16.5 0 0 1 174.5 18V34M174.5 142V158A16.5 16.5 0 0 1 158 174.5H142M34 174.5H18A16.5 16.5 0 0 1 1.5 158V142" />
              </svg>
              <QrCode className="absolute top-37 left-9 size-36 rounded-[14px] bg-white" />
              <span className="absolute top-86 left-8 flex h-9 w-38 items-center justify-center gap-1.5 rounded-full bg-primary text-[13px] font-semibold text-primary-foreground">
                <Check className="size-3.5" />
                Convite do Kiga
              </span>
            </Phone>
          </Step>

          <Step
            title="Ele aceita"
            description="Só depois disso vocês ficam conectados."
            connector={
              <Connector
                d="M0 130H32A12 12 0 0 0 44 118V72A12 12 0 0 1 56 60H88"
                className="stroke-[#4ADE80] stroke-3"
              />
            }
          >
            <Phone>
              <div className="flex flex-col items-center pt-23 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Stethoscope className="size-7" />
                </span>
                <p className="mt-5 text-xl leading-[1.2] font-bold tracking-tight">
                  Você recebeu
                  <br />
                  um convite
                </p>
                <p className="mt-3 w-44 text-[13px] leading-[1.45] font-medium text-muted-foreground">
                  Seu profissional de saúde quer acompanhar seus registros.
                </p>
              </div>
              <span className="absolute top-87 left-4 grid h-11.5 w-46 place-items-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
                Aceitar convite
              </span>
              <span className="absolute top-103 w-full text-center text-[13px] font-semibold text-muted-foreground">
                Agora não
              </span>
              <span className="absolute top-93 left-39.5 size-11 rounded-full border-[1.5px] border-white/80 bg-zinc-600/50" />
            </Phone>
          </Step>

          <Step
            title="Você acompanha"
            description="Cada novo registro entra no seu painel."
          >
            <div className="flex w-64 flex-col gap-4.5 rounded-[20px] border-2 border-[#4ADE80] bg-card p-5.5">
              <div className="flex items-center gap-3.5">
                <span className="grid size-11 place-items-center rounded-full bg-secondary">
                  <UserRound className="size-5" />
                </span>
                <div>
                  <p className="leading-snug font-semibold">Paciente</p>
                  <p className="text-sm text-muted-foreground">Aceitou agora</p>
                </div>
              </div>
              <span className="flex h-9 items-center justify-center gap-2 rounded-full bg-[#4ADE80]/15 text-sm font-semibold text-[#4ADE80]">
                <Check className="size-4" />
                Conectado
              </span>
              <p className="text-[13px] font-semibold">Primeiros registros</p>
              <svg viewBox="0 0 206.5 101.5">
                {FIRST_NOTES.map((weeks, weekday) =>
                  [...weeks].map((mood, week) => (
                    <rect
                      key={`${weekday}-${week}`}
                      x={week * 17.5}
                      y={weekday * 17.5}
                      width={14}
                      height={14}
                      rx={4}
                      fill={MOODS[Number(mood)].color}
                    />
                  )),
                )}
              </svg>
            </div>
          </Step>
        </ol>
      </div>
    </RevealSection>
  );
}
