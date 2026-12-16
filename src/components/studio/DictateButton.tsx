import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";

type Rec = { start: () => void; stop: () => void; continuous: boolean; interimResults: boolean; lang: string; onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null; onstart: (() => void) | null };

export const DICTATE_MESSAGES: Record<string, string> = {
  unsupported: "Dictation isn't available in this browser. Use Chrome or Edge, or your keyboard's microphone key.",
  "not-allowed": "Microphone is blocked. Allow microphone access for this site in your browser settings, then press Dictate again.",
  "service-not-allowed": "Microphone is blocked. Allow microphone access for this site in your browser settings, then press Dictate again.",
  "no-speech": "No speech heard. Press Dictate and start speaking.",
  "audio-capture": "No microphone found. Connect a microphone and try again.",
  network: "Dictation needs an internet connection. Check your connection and try again.",
};

/** Browser speech-to-text (no server, no AI cost). Keeps listening until Stop; shows a plain message on failure. */
export function DictateButton({ onText }: { onText: (text: string) => void }) {
  const [supported, setSupported] = useState(true);
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState("");
  const rec = useRef<Rec | null>(null);
  const want = useRef(false);
  const cb = useRef(onText);
  cb.current = onText;
  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    setSupported(Boolean(w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]));
    return () => { want.current = false; rec.current?.stop(); };
  }, []);
  const stop = () => { want.current = false; rec.current?.stop(); setOn(false); };
  const toggle = () => {
    if (on) { stop(); return; }
    setMsg("");
    const w = window as unknown as Record<string, new () => Rec>;
    const R = w["SpeechRecognition"] ?? w["webkitSpeechRecognition"];
    if (!R) { setMsg(DICTATE_MESSAGES["unsupported"]!); return; }
    const r = new R();
    r.continuous = true; r.interimResults = false; r.lang = "en-AU";
    r.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) { const res = e.results[i]!; if (res.isFinal) cb.current(res[0]!.transcript); } };
    r.onstart = () => setOn(true);
    r.onerror = (e) => { if (e.error === "aborted") return; setMsg(DICTATE_MESSAGES[e.error] ?? `Dictation stopped (${e.error}). Press Dictate to try again.`); if (e.error !== "no-speech") want.current = false; };
    r.onend = () => { if (want.current) { try { r.start(); return; } catch { /* fall through */ } } want.current = false; setOn(false); };
    rec.current = r; want.current = true;
    try { r.start(); setOn(true); } catch { want.current = false; setOn(false); setMsg("Dictation couldn't start. Press Dictate again."); }
  };
  return (
    <span className="inline-flex flex-col gap-1">
      <Button type="button" variant="outline" size="sm" onClick={toggle} aria-pressed={on} disabled={!supported && !!msg}>
        {on ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />} {on ? "Stop dictation" : "Dictate"}
      </Button>
      {on ? <span role="status" className="text-xs text-primary">Listening… speak now</span> : null}
      {msg ? <span role="alert" className="max-w-xs text-xs text-muted-foreground">{msg}</span> : null}
    </span>
  );
}
