import { CalendarDays } from "lucide-react";
import { writtenLabel } from "@/lib/cards";

/** Story 4: "Written <Month Year>", plus a red OLD tag when the newest answer is over 12 months old. */
export function Written({ date }: { date: string }) {
  const w = writtenLabel(new Date(date));
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
      <CalendarDays className="size-3.5" aria-hidden />
      {w.text}
      {w.old && (
        <>
          <span aria-hidden>·</span>
          <span className="rounded bg-destructive px-1.5 py-0.5 text-xs font-bold text-destructive-foreground">
            OLD
          </span>
        </>
      )}
    </span>
  );
}

export function isCardOld(date: string) {
  return writtenLabel(new Date(date)).old;
}

export function OldNote() {
  return (
    <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      <strong>OLD:</strong> this card is more than 12 months old. Roles change every year – check
      with a recent intern.
    </p>
  );
}

export function SampleTag() {
  return (
    <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-muted-foreground">
      SAMPLE
    </span>
  );
}

export function Footer() {
  return (
    <p className="mt-12 text-center text-xs text-muted-foreground">
      Based on what past interns shared. Not a prediction of a PPO.
    </p>
  );
}
