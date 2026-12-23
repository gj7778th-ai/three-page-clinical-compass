import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SlotButtons, usePictureSlot } from "@/components/PictureSpaces";
import { useIsOwner } from "@/lib/owner";
import { EXAM_PICTURE_PAGE, examPictureKey } from "@/lib/examPictureNeed";

const NEUTRAL = "Picture for this question";

/**
 * Picture space for a question that needs a picture but has none. Owner and editors see a placeholder with Upload and
 * Build by Lovable; once a picture is saved every candidate sees it, with a neutral caption until the answer is checked.
 * Readers never see an empty box.
 */
export function ExamPictureSpace({ itemId, pictureId, done }: { itemId: string; pictureId: string; done: boolean }) {
  const privileged = useIsOwner();
  const slot = usePictureSlot(EXAM_PICTURE_PAGE, examPictureKey(itemId));
  const [asking, setAsking] = useState(false), [text, setText] = useState(""), [sent, setSent] = useState(false);
  const request = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("picture_edit_requests").insert({ picture_url: examPictureKey(itemId), page_path: EXAM_PICTURE_PAGE, aspects: ["build-by-lovable"], instruction: `Question ${itemId}, picture ${pictureId}: ${text.trim()}` });
      if (error) throw error;
    },
    onSuccess: () => { setSent(true); setAsking(false); setText(""); },
  });
  const row = slot.row;
  const url = row?.url && (row.action !== "hide" || privileged) ? row.url : null;
  if (!url && !privileged) return null;
  return (
    <figure data-testid="exam-picture-space" data-no-picture-tools className="mt-3 max-w-xl">
      {url
        ? <><img src={url} alt={done ? row?.caption ?? NEUTRAL : NEUTRAL} loading="lazy" className={`h-auto w-full rounded border ${row?.action === "hide" ? "opacity-50" : ""}`} />
          <figcaption className="mt-1 text-sm text-muted-foreground">{done ? row?.caption ?? NEUTRAL : NEUTRAL}{privileged && row?.action === "hide" ? " (hidden from candidates)" : ""}</figcaption></>
        : <div className="rounded-md border-2 border-dashed bg-muted p-6 text-center text-sm text-muted-foreground">Picture needed for this question<span className="block text-xs">Picture number {pictureId} · only you can see this space</span></div>}
      {privileged && <>
        <SlotButtons slot={slot} hasPicture={!!url} />
        <div className="no-print mt-2 space-y-2 text-sm">
          <button type="button" className="rounded border bg-background px-2 py-1 text-xs font-semibold" onClick={() => setAsking((v) => !v)}>✨ Build by Lovable</button>
          {asking && <div className="space-y-2">
            <label className="block text-xs font-semibold" htmlFor={`build-${itemId}`}>Describe the picture you want</label>
            <textarea id={`build-${itemId}`} value={text} onChange={(e) => setText(e.target.value)} rows={3} className="w-full rounded border bg-background p-2" placeholder="What it shows, style, labels and colours. No diagnosis written on the picture." />
            <button type="button" disabled={!text.trim() || request.isPending} className="rounded border bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground disabled:opacity-40" onClick={() => request.mutate()}>{request.isPending ? "Saving…" : "Save request"}</button>
          </div>}
          {sent && <p role="status">Request saved. It is listed under Picture change requests on the owner page and is built at the next update.</p>}
          {request.error && <p role="alert" className="text-destructive">That did not save. Please try again.</p>}
        </div>
      </>}
    </figure>
  );
}
