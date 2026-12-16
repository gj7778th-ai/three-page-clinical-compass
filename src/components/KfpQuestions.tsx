import type { ReactNode } from "react";

type Q = { info?: string; prompt: string; options?: number[] };

/** KFP with several questions: each question is shown in bold with its own choices underneath. */
export function KfpQuestions({ questions, opts, renderOption }: { questions: Q[]; opts: string[]; renderOption: (i: number, letter: string) => ReactNode }) {
  const assigned = new Set(questions.flatMap((q) => q.options ?? []));
  const spare = opts.map((_, i) => i).filter((i) => !assigned.has(i));
  const all = questions.every((q) => Array.isArray(q.options));
  return (
    <div className="mt-3 space-y-4">
      {questions.map((q, n) => (
        <section key={n} className="rounded-md border bg-card/60 p-3">
          {q.info && <p className="mb-2 whitespace-pre-line text-sm"><b>Further information: </b>{q.info}</p>}
          <p className="font-semibold text-primary">Question {n + 1}: {q.prompt}</p>
          {all && <ul className="mt-2 space-y-1">{(q.options ?? []).map((i, k) => <li key={i}>{renderOption(i, String.fromCharCode(65 + k))}</li>)}</ul>}
        </section>
      ))}
      {!all && <ul className="space-y-1">{opts.map((_, i) => <li key={i}>{renderOption(i, String.fromCharCode(65 + i))}</li>)}</ul>}
      {all && spare.length > 0 && <ul className="space-y-1">{spare.map((i, k) => <li key={i}>{renderOption(i, String.fromCharCode(65 + k))}</li>)}</ul>}
    </div>
  );
}
