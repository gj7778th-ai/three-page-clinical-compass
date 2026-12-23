import { MAX_TASK_PROMPTS } from "@/lib/stationWorkingPad";

/** One examiner prompt, shown only after a saved answer missed a checklist step (owner, 23 Dec 2026). */
export function PromptBubble({ count, text, label = "Examiner prompt", moveOn }: { count: number; text: string; label?: string; moveOn: string }) {
  return (
    <div role="status" aria-label={label} className="relative ml-4 mt-3 max-w-xl rounded-2xl rounded-tl-none border-2 border-primary bg-secondary p-3 shadow-sm">
      <p className="text-xs font-semibold text-primary">{label} {count} of {MAX_TASK_PROMPTS}</p>
      <p className="mt-1 whitespace-pre-line text-base text-foreground">{text}</p>
      <p className="mt-1 text-xs text-muted-foreground">Add to your answer, or press {moveOn} again to move on.</p>
    </div>
  );
}
