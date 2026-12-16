import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Reader box: enter a single-use owner code to get free access. */
export function RedeemCode() {
  const [code, setCode] = useState("");
  const qc = useQueryClient();
  const redeem = useMutation({
    mutationFn: async () => {
      const { data, error } = await (supabase as any).rpc("redeem_access_code", { _code: code });
      if (error) throw new Error(error.message);
      return data as string;
    },
    onSuccess: () => { setCode(""); qc.invalidateQueries({ queryKey: ["subscription"] }); },
  });
  return (
    <form className="mt-4 rounded-md border p-3 text-left text-sm" onSubmit={(e) => { e.preventDefault(); if (code.trim()) redeem.mutate(); }}>
      <label htmlFor="access-code" className="font-semibold">Have a free-access code?</label>
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <input id="access-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="VITA-XXXX-XXXX" className="min-w-0 rounded-md border bg-background px-2 py-1.5 uppercase" />
        <button type="submit" disabled={redeem.isPending || !code.trim()} className="shrink-0 rounded-md bg-primary px-3 py-1.5 font-semibold text-primary-foreground disabled:opacity-50">Use code</button>
      </div>
      {redeem.error && <p role="alert" className="mt-2 text-red-700">{(redeem.error as Error).message}</p>}
      {redeem.data && <p className="mt-2 text-green-800">Free access until {new Date(redeem.data).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}.</p>}
    </form>
  );
}
