import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set a new password – GP Atlas" }, { name: "robots", content: "noindex" }] }),
  component: Reset,
});

function Reset() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) setMsg(error.message); else navigate({ to: "/account" });
  };
  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-3xl font-bold">Set a new password</h1>
      <form onSubmit={save} className="mt-4 space-y-3">
        <label htmlFor="new-pw" className="text-sm font-medium">New password</label>
        <Input id="new-pw" type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} />
        <Button type="submit" className="w-full">Save password</Button>
      </form>
      {msg && <p className="mt-3 text-sm text-red-700">{msg}</p>}
    </main>
  );
}
