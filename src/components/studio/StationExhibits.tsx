import { useEffect, useState } from 'react';
import { PictureBanner } from '@/components/PictureBanner';

export type StationExhibit = {
  stationId: string; kind: 'ecg' | 'radiology'; src: string;
  width: number; height: number; reviewOnly: boolean;
  interpretation: string; caption: string; source: string;
  author: string; license: string; review: string;
};
export function visibleStationExhibits(rows: StationExhibit[], stationId: string, reviewed: boolean) {
  return rows.filter(row => row.stationId === stationId && (reviewed || !row.reviewOnly));
}
/** Original-first loading retains progress IDs; its generated twin provides the explicit exhibit ID. */
export function stationExhibitId(item: { sid: string; [key: string]: unknown }): string {
  const twin = item['generatedSource'];
  if (twin && typeof twin === 'object' && 'sid' in twin && typeof twin.sid === 'string') return twin.sid;
  return item.sid;
}

/** Only mounted after a material request or submission; no diagnostic captions before submission. */
export function StationExhibits({ stationId, reviewed = false }: { stationId: string; reviewed?: boolean }) {
  const [rows, setRows] = useState<StationExhibit[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    fetch('/exam-studio/exhibits/index.json').then(response => {
      if (!response.ok) throw new Error('Exhibit register unavailable');
      return response.json() as Promise<StationExhibit[]>;
    }).then(value => { if (active) setRows(value); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  const shown = visibleStationExhibits(rows, stationId, reviewed);
  if (failed) return <p role="status" className="text-sm text-muted-foreground">Teaching exhibits could not load. The original case material remains available.</p>;
  if (!shown.length) return null;
  return <section aria-label="Station visual exhibits" className="min-w-0 space-y-4">
    {shown.map((row, index) => <figure key={row.src} className="min-w-0 overflow-hidden rounded-md border border-border bg-background p-3">
      <PictureBanner title={reviewed ? row.kind === 'ecg' ? 'ECG teaching exhibit' : 'Reference CT example' : 'Exhibit'} hideTitle={!reviewed} />
      <img src={row.src} alt={reviewed ? `${row.kind === 'ecg' ? 'ECG' : 'CT'} teaching exhibit ${index + 1}` : `Exhibit ${index + 1} — simulated lead II rhythm strip`} width={row.width} height={row.height} loading="lazy" className="max-h-96 w-full object-contain" />
      <figcaption className="mt-2 space-y-2 text-sm">
        <p>{row.caption}</p>
        {reviewed && <><p>{row.interpretation}</p><p className="text-xs text-muted-foreground">{row.review}. {row.author} · {row.license} · <a href={row.source} target="_blank" rel="noreferrer" className="underline">Source</a></p></>}
      </figcaption>
    </figure>)}
  </section>;
}