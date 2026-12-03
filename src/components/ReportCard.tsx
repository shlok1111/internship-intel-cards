import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Flag, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { REPORT_REASONS, reportSchema } from "@/lib/cards";
import { submitReport } from "@/lib/cards.functions";

export function ReportCard({ cardKey }: { cardKey: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const queryClient = useQueryClient();
  const save = useServerFn(submitReport);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async () => {
      setSent(true);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["cards"] }),
        queryClient.invalidateQueries({ queryKey: ["card", cardKey] }),
      ]);
    },
    onError: () => setError("Couldn't send your report. Please try again."),
  });

  return (
    <div className="mt-6">
      {sent ? <p role="status" className="text-sm text-muted-foreground">Thanks – our team will check this card.</p> : <>
        <Button variant="ghost" className="text-muted-foreground" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Flag aria-hidden /> Report this card
        </Button>
        {open && <form className="mt-3 space-y-4 rounded-lg border bg-card p-4" onSubmit={(event) => {
          event.preventDefault();
          const result = reportSchema.safeParse({ card_key: cardKey, reason, note });
          if (!result.success) {
            setError(reason ? result.error.issues[0]?.message ?? "Please check your report." : "Choose a reason.");
            return;
          }
          setError(null);
          mutation.mutate({ data: result.data });
        }}>
          <fieldset disabled={mutation.isPending}>
            <legend className="mb-2 text-sm font-semibold">Reason</legend>
            <RadioGroup value={reason} onValueChange={setReason} aria-label="Reason">
              {REPORT_REASONS.map((option, index) => <label key={option} className="flex items-center gap-2 text-sm" htmlFor={`report-reason-${index}`}>
                <RadioGroupItem value={option} id={`report-reason-${index}`} />{option}
              </label>)}
            </RadioGroup>
          </fieldset>
          <div>
            <label htmlFor="report-note" className="text-sm font-semibold">Note (optional)</label>
            <Textarea id="report-note" className="mt-2" maxLength={200} value={note} disabled={mutation.isPending} onChange={(event) => setNote(event.target.value)} />
            <p className="mt-1 text-right text-xs text-muted-foreground">{note.length}/200</p>
          </div>
          {error && <p role="alert" className="text-sm text-muted-foreground">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" disabled={mutation.isPending}><Send aria-hidden />{mutation.isPending ? "Sending…" : "Send report"}</Button>
            <Button type="button" variant="ghost" disabled={mutation.isPending} onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>}
      </>}
    </div>
  );
}