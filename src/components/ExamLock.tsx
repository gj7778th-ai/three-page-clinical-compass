import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useExamAccess } from "@/lib/examAccess";

/** Shows children only to subscribers, owner and editors; others get the subscription prompt and the free practice exam. */
export function ExamLock({ children }: { children: ReactNode }) {
  const { ready, allowed } = useExamAccess();
  if (!ready) return <main className="mx-auto max-w-3xl p-6 text-muted-foreground">Checking your subscription…</main>;
  if (allowed) return <>{children}</>;
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-center">
      <p className="text-4xl" aria-hidden>🔒</p>
      <h1 className="mt-2 font-display text-2xl font-bold">Exam Studio is for subscribers</h1>
      <p className="mt-2 text-muted-foreground">Subscribe to open the full MCQ, EMQ, KFP, StAMPS, CCE, OSCE, CBD and PESCI banks. The practice exam stays free for everyone. Owner, editors and subscribers: sign in to open it.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/subscribe" className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">Subscribe</Link>
        <Link to="/account" className="rounded-md border px-4 py-2 font-semibold">Sign in</Link>
        <Link to="/exam-studio/mock" className="rounded-md border px-4 py-2 font-semibold">Try the free practice exam</Link>
      </div>
    </main>
  );
}
