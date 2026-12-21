import { useState } from "react";

/** Only the next hint is offered; closing a tier also conceals later hints. */
export function CascadingPrompts({ prompts }: { prompts: readonly string[] }) {
  const [opened, setOpened] = useState(0);
  if (!prompts.length) return <p className="text-sm">No authored prompt is supplied for this task.</p>;
  // Keep all authored words when older cases carry more than three cues.
  const tiers = prompts.length > 3 ? [...prompts.slice(0, 2), prompts.slice(2).join('\n\n')] : prompts;
  return <section aria-label="Cascading prompts" className="space-y-2">
    {tiers.slice(0, Math.min(tiers.length, opened + 1)).map((prompt, i) => <div key={i} className="rounded-md border p-2">
      <button type="button" aria-expanded={opened > i} className="font-semibold text-sm" onClick={() => setOpened(value => value > i ? i : i + 1)}>Prompt {i + 1}</button>
      {opened > i && <p className="mt-2 whitespace-pre-line text-sm">{prompt}</p>}
    </div>)}
  </section>;
}