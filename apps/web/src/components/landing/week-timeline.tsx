import { MOODS } from "@/components/landing/moods";

/** Os dias e os humores são os mesmos da última semana do mapa. */
const ENTRIES = [
  {
    day: "Segunda",
    time: "21:40",
    mood: 3,
    text: "Voltei pro trabalho. Dia comprido, mas passou.",
  },
  {
    day: "Terça",
    time: "23:05",
    mood: 2,
    text: "Discuti com minha mãe no telefone. Fiquei remoendo até tarde.",
  },
  {
    day: "Quarta",
    time: "19:20",
    mood: 4,
    text: "Caminhei na volta do trabalho. Fez diferença.",
  },
  {
    day: "Quinta",
    time: "22:10",
    mood: 3,
    text: "Ela me chamou pro almoço de domingo. Ainda não respondi.",
  },
];

const STEP_MS = 550;
const LINE =
  "absolute top-7 -bottom-1 left-2 w-0.5 origin-top rounded-full transition-transform duration-500 motion-safe:starting:scale-y-0";
const ITEM =
  "transition duration-500 motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0";
const SESSION_DOT =
  "mt-1 size-4.5 shrink-0 rounded-full border-2 border-primary";

export default function WeekTimeline() {
  return (
    <div
      role="img"
      aria-label="Quatro registros de um paciente, de segunda a quinta, entre uma sessão e a próxima"
    >
      <div className="relative flex gap-5 pb-8">
        <span className={`${LINE} bg-accent`} />
        <span className={SESSION_DOT} />
        <p className="text-lg font-semibold">
          Sessão
          <span className="ml-2.5 text-sm font-medium text-muted-foreground">
            11 de dezembro
          </span>
        </p>
      </div>
      {ENTRIES.map(({ day, time, mood, text }, index) => (
        <div key={day} className="relative flex gap-5 pb-8">
          <span
            className={`${LINE} bg-accent`}
            style={{ transitionDelay: `${(index + 1) * STEP_MS + 250}ms` }}
          />
          <span
            className={`${ITEM} mt-1 size-4.5 shrink-0 rounded-full`}
            style={{
              background: MOODS[mood].color,
              transitionDelay: `${(index + 1) * STEP_MS}ms`,
            }}
          />
          <div
            className={`${ITEM} min-w-0 flex-1`}
            style={{ transitionDelay: `${(index + 1) * STEP_MS}ms` }}
          >
            <p className="flex items-baseline gap-2.5 text-sm leading-6.5 font-medium text-muted-foreground">
              {day}
              <span>{time}</span>
              <span className="ml-auto">{MOODS[mood].label}</span>
            </p>
            <p className="mt-0.5 text-xl leading-snug font-medium text-balance">
              {text}
            </p>
          </div>
        </div>
      ))}
      <div
        className={`${ITEM} flex gap-5`}
        style={{ transitionDelay: `${(ENTRIES.length + 1) * STEP_MS}ms` }}
      >
        <span className={SESSION_DOT} />
        <p className="text-lg font-semibold">Próxima sessão</p>
      </div>
    </div>
  );
}
