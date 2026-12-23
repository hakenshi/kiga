import { cn } from "@kiga/ui/lib/utils";

const DAYS = [
  { weekday: "S", day: 12, forgotten: false },
  { weekday: "D", day: 13, forgotten: false },
  { weekday: "S", day: 14, forgotten: false },
  { weekday: "T", day: 15, forgotten: true },
  { weekday: "Q", day: 16, forgotten: false },
  { weekday: "Q", day: 17, forgotten: false },
  { weekday: "S", day: 18, forgotten: false },
];

export default function MedicationWeek({
  dayClassName,
}: {
  dayClassName: string;
}) {
  return (
    <div className="flex justify-between text-center text-xs font-medium text-muted-foreground">
      {DAYS.map(({ weekday, day, forgotten }) => (
        <div
          key={day}
          className={cn(
            "flex flex-col items-center gap-1.5",
            forgotten && "text-foreground",
          )}
        >
          {weekday}
          <span
            className={cn(
              "grid place-items-center rounded-full font-semibold",
              forgotten ? "bg-primary text-primary-foreground" : "bg-secondary",
              dayClassName,
            )}
          >
            {day}
          </span>
        </div>
      ))}
    </div>
  );
}
