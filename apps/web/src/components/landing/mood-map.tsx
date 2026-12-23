import { MOODS } from "@/components/landing/moods";

/** Uma linha por dia da semana, de segunda a domingo, e uma coluna por semana. */
const WEEKDAYS = [
  "3040045404405002023022432233025004403030553054031403",
  "4450454423500323221012121011234032444404004400005252",
  "4530343504333000032020012221204032204445344043000434",
  "4504004450453440022330023323305003445345032004034243",
  "0502503443040230200311023031343004340234453044023342",
  "450003050304000300311120230220304000040504454543343",
  "055300000034000330203021020002040340040403004402030",
];

const WEEKDAY_LABELS = [
  { label: "Seg", y: 32 },
  { label: "Qua", y: 65 },
  { label: "Sex", y: 98 },
];

const MONTHS = [
  { label: "Jan", x: 75 },
  { label: "Fev", x: 141 },
  { label: "Mar", x: 207 },
  { label: "Abr", x: 289.5 },
  { label: "Mai", x: 355.5 },
  { label: "Jun", x: 421.5 },
  { label: "Jul", x: 504 },
  { label: "Ago", x: 570 },
  { label: "Set", x: 652.5 },
  { label: "Out", x: 718.5 },
  { label: "Nov", x: 784.5 },
  { label: "Dez", x: 867 },
];

export default function MoodMap() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p className="text-[17px] font-bold tracking-tight">
          310 registros no último ano
        </p>
        <p className="text-[13px] text-muted-foreground">
          236 dias com registro
        </p>
      </div>

      {/* Em telas estreitas, sobram à vista os meses mais recentes */}
      <div className="flex justify-end overflow-hidden">
        <svg viewBox="0 0 900 137.5" className="w-full min-w-216 shrink-0">
          <g className="fill-muted-foreground text-[11px] font-medium">
            {WEEKDAY_LABELS.map(({ label, y }) => (
              <text key={label} x={0} y={y}>
                {label}
              </text>
            ))}
            {MONTHS.map(({ label, x }) => (
              <text key={label} x={x} y={11}>
                {label}
              </text>
            ))}
          </g>
          {WEEKDAYS.map((weeks, weekday) =>
            [...weeks].map((mood, week) => (
              <rect
                key={`${weekday}-${week}`}
                x={42 + week * 16.5}
                y={22 + weekday * 16.5}
                width={13}
                height={13}
                rx={3.5}
                fill={MOODS[Number(mood)].color}
                className="transition-opacity duration-300 motion-safe:not-in-data-revealed:opacity-0"
                style={{ transitionDelay: `${week * 25}ms` }}
              />
            )),
          )}
          {/* Dia aberto logo abaixo do mapa */}
          <rect
            x={881.25}
            y={85.75}
            width={17.5}
            height={17.5}
            rx={5.5}
            strokeWidth={1.5}
            className="fill-none stroke-foreground"
          />
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
        <p>Cada quadrado é um dia, na cor do humor mais frequente</p>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {MOODS.map(({ label, color }) => (
            <span key={label} className="flex items-center gap-1.5">
              <span
                className="size-2.75 rounded-[3px]"
                style={{ background: color }}
              />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
