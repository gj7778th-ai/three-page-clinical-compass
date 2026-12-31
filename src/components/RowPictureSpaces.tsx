import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useIsOwner } from "@/lib/owner";
import { isSignTableHeader, rowPictureKey, SIGN_PAGES } from "@/lib/signAdditions";
import { Space } from "./PictureSpaces";

type Host = { key: string; node: HTMLElement; label: string };
const text = (el: Element | null | undefined) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();

/**
 * One picture space for every sign row without a picture (signs chapters) and every empty tile (Radiology Album).
 * Readers see only saved pictures; the owner and editors get Add, Upload and Create with Lovable on each one.
 * A sign that already has a picture keeps the picture tools on that picture.
 */
export function RowPictureSpaces({ slug, root, html }: { slug: string; root: HTMLElement | null; html: string }) {
  const editor = useIsOwner();
  const [hosts, setHosts] = useState<Host[]>([]);
  useEffect(() => {
    if (!root || !html) return;
    let timer: ReturnType<typeof setTimeout> | undefined, signature = "", placed: Host[] = [];
    const scan = () => {
      // While the owner edits the page text, nothing is placed inside it.
      if (root.querySelector('[contenteditable="true"]')) return;
      const found: { anchor: string; name: string; into: HTMLElement; kind: "sign" | "tile" }[] = [];
      if (SIGN_PAGES.has(slug)) {
        root.querySelectorAll<HTMLTableElement>("table").forEach((table) => {
          if (table.closest("[data-sign-additions],[data-picture-space]")) return;
          const rows = Array.from(table.rows);
          const listed = isSignTableHeader(Array.from(rows[0]?.cells ?? []).map((c) => text(c)));
          rows.forEach((row, i) => {
            // Named sign rows carry their own anchor; other rows count only in a table that lists one sign per row.
            if (!row.id && (!listed || i === 0)) return;
            const first = row.cells[0]?.cloneNode(true) as HTMLElement | undefined; first?.querySelectorAll("[data-picture-space]").forEach((n) => n.remove());
            const name = text(first);
            if (!name || Array.from(row.querySelectorAll("img")).some((img) => !img.closest("[data-picture-space]"))) return;
            const into = row.cells[row.cells.length - 1];
            if (into) found.push({ anchor: row.id, name, into, kind: "sign" });
          });
        });
      } else {
        root.querySelectorAll<HTMLElement>("figure.ra-tile").forEach((tile) => {
          if (!tile.querySelector(".ra-empty")) return;
          found.push({ anchor: "", name: `${tile.dataset["t"] ?? text(tile.querySelector("figcaption b"))} ${tile.dataset["mod"] ?? ""}`, into: tile, kind: "tile" });
        });
      }
      const next = `${found.length}:` + found.map((f) => f.anchor || f.name).join("|");
      if (next === signature && placed.every((h) => h.node.isConnected)) return;
      signature = next;
      placed.forEach((h) => h.node.remove());
      const seen = new Map<string, number>();
      placed = found.flatMap((f) => {
        const key = rowPictureKey(f.kind, f.anchor, f.name, seen); if (!key) return [];
        const node = document.createElement("div"); node.dataset["pictureSpace"] = "1"; node.dataset["rowPicture"] = "1"; node.dataset["noPictureTools"] = "1";
        if (f.kind === "tile") f.into.querySelector(".ra-empty")?.after(node); else f.into.append(node);
        return [{ key, node, label: f.kind === "tile" ? "＋ Add picture" : "＋ Add picture to this sign" }];
      });
      setHosts(placed);
    };
    const observer = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(scan, 300); });
    observer.observe(root, { childList: true, subtree: true });
    timer = setTimeout(scan, 150);
    return () => { observer.disconnect(); clearTimeout(timer); placed.forEach((h) => h.node.remove()); setHosts([]); };
  }, [root, html, slug]);
  return <>{hosts.map(({ key, node, label }) => createPortal(<Space page={`/guide/${slug}`} k={key} owner={editor} addLabel={label} />, node, key))}</>;
}
