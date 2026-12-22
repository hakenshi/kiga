export default function ActivityProgress({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3.5">
      <div className="flex flex-1 gap-1 *:h-1.5 *:flex-1 *:rounded-full">
        <span className="bg-primary" />
        <span className="bg-primary" />
        <span className="bg-accent" />
      </div>
      <span className="text-sm font-semibold">{label}</span>
    </div>
  );
}
