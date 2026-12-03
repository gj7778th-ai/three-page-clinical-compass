import { useEffect, useState } from "react";
import { useRole } from "./owner";

/** Flip to true when Part 4 Conditions is complete and should show on the published site. */
export const CONDITIONS_PUBLIC = false;
/** Flip to true when Part 3 Procedures & Skin Surgery is ready for the published site. */
export const PROCEDURES_PUBLIC = false;

/** True on Lovable preview hosts and local development; false on the published site. Selects behaviour only, never authorises. */
export function isDevPreviewHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h === "127.0.0.1") return true;
  if (/\.(lovableproject|lovableproject-dev)\.com$/.test(h)) return true;
  const first = h.split(".")[0] ?? "";
  const suffix = /\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(h);
  if (!suffix) return false;
  if (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(first)) return true;
  if (/^live--[0-9a-f-]{36}(?:-thr_[a-z0-9]+)?$/.test(first)) return true;
  if (/^project--.+-dev$/.test(first)) return true;
  return false;
}

/** Conditions (Part 4) are visible publicly only once CONDITIONS_PUBLIC is set; until then only in preview. Evaluated after mount. */
export function useShowConditions(): boolean {
  const [show, setShow] = useState(CONDITIONS_PUBLIC);
  const role = useRole();
  useEffect(() => { if (!CONDITIONS_PUBLIC) setShow(isDevPreviewHost(window.location.hostname)); }, []);
  return show || role !== null;
}

/** Procedures (Part 3) are visible publicly only once PROCEDURES_PUBLIC is set; until then only in preview. Evaluated after mount. */
export function useShowProcedures(): boolean {
  const [show, setShow] = useState(PROCEDURES_PUBLIC);
  const role = useRole();
  useEffect(() => { if (!PROCEDURES_PUBLIC) setShow(isDevPreviewHost(window.location.hostname)); }, []);
  return show || role !== null;
}
