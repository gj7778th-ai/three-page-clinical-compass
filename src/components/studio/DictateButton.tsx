import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";

type Rec = { start: () => void; stop: () => void; continuous: boolean; interimResults: boolean; lang: string; onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null };

/** Browser speech-to-text (no server, no AI cost); hidden where unsupported. */
export function DictateButton({ onText }: { onText: (text: string) => void }) {
  const [supported, setSupported] = useState(false);
  const [on, setOn] = useState(false);
  const rec = useRef<Rec | null>(null);
  const cb = useRef(onText);
  cb.current = onText;
  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    setSupported(Boolean(w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]));
    return () => rec.current?.stop();
  }, []);
  if (!supported) return null;
  const toggle = () => {
    if (on) { rec.current?.stop(); return; }
    const w = window as unknown as Record<string, new () => Rec>;
    const R = w["SpeechRecognition"] ?? w["webkitSpeechRecognition"];
    if (!R) return;
    const r = new R();
    r.continuous = true; r.interimResults = false; r.lang = "en-AU";
    r.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) { const res = e.results[i]!; if (res.isFinal) cb.current(res[0]!.transcript); } };
    r.onend = () => setOn(false);
    rec.current = r; r.start(); setOn(true);
  };
  return (
    <Button type="button" variant="outline" size="sm" onClick={toggle} aria-pressed={on}>
      {on ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />} {on ? "Stop dictation" : "Dictate"}
    </Button>
  );
}
