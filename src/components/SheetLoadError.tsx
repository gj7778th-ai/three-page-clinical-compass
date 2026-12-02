import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

/** Friendly load failure for sheet pages: offers Try again (the loader already retried). */
export function SheetLoadError({ error, reset, back }: ErrorComponentProps & { back: { to: "/book" | "/emergencies"; label: string } }) {
  const router = useRouter();
  const retry = () => { void router.invalidate().then(() => reset()); };
  return (
    <main className="mx-auto max-w-xl p-6 text-center">
      <h1 className="text-xl font-bold">This sheet didn't load</h1>
      <p className="mt-2 text-sm text-muted-foreground">{error instanceof Error && /sheet/i.test(error.message) ? error.message : "The connection dropped while loading. Please try again."}</p>
      <div className="mt-4 flex justify-center gap-2">
        <button type="button" onClick={retry} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Try again</button>
        <Link to={back.to} className="rounded-md border px-4 py-2 text-sm">{back.label}</Link>
      </div>
    </main>
  );
}
