import { writtenLabel } from "@/lib/cards";

export function Written({ date }: { date: string }) {
  const w = writtenLabel(new Date(date));
  return (
    <span className="text-sm text-muted-foreground">
      {w.text}
      {w.old && (
        <>
          {" · "}
          <span className="rounded bg-destructive px-1.5 py-0.5 text-xs font-bold text-destructive-foreground">OLD</span>
        </>
      )}
    </span>
  );
}

export function Footer() {
  return (
    <p className="mt-10 text-center text-xs text-muted-foreground">
      Based on what past interns shared. Not a prediction of a PPO.
    </p>
  );
}
