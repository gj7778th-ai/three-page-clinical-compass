import { GOODIES } from "@/lib/goodies";

/** Owner's offline apps, grouped; each opens in a new tab so the sheet stays open. */
export function GoodiesGrid({ title = "🎁 Goodies — clinical apps", exclude = [] }: { title?: string; exclude?: string[] }) {
  const list = GOODIES.filter((g) => !exclude.includes(g.href));
  const groups = [...new Set(list.map((g) => g.group))];
  return (
    <section className="mb-6 rounded-lg border bg-card p-4" aria-labelledby="goodies-h">
      <h2 id="goodies-h" className="mb-3 font-display text-lg font-bold text-primary">{title}</h2>
      {groups.map((grp) => (
        <div key={grp} className="mb-3">
          <h3 className="mb-1 text-sm font-semibold text-muted-foreground">{grp}</h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {list.filter((g) => g.group === grp).map((g) => (
              <li key={g.href}>
                <a href={g.href} target="_blank" rel="noopener" className="block h-full rounded-md border bg-background p-3 hover:bg-secondary">
                  <span className="font-semibold">🧰 {g.name}</span>
                  <span className="block text-xs text-muted-foreground">{g.what}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
