#!/usr/bin/env python3
"""Reconstruct exact original GP Atlas PDFs from version-controlled binary parts.

Run from a clone of the repository:
    python docs/gp-atlas-book-2026-12/reconstruct.py --output ./GP_Atlas_Book
Optional: --volume E1 (or F0–F6, Q0–Q6, A1).
Each part and finished PDF is checked against the SHA-256 release manifest.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import pathlib
import shutil
import sys
import tempfile

BASE = pathlib.Path(__file__).resolve().parent

def digest(path: pathlib.Path) -> str:
    with path.open("rb") as f:
        h = hashlib.sha256()
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
        return h.hexdigest()

def checked_path(rel: str) -> pathlib.Path:
    path = (BASE / rel).resolve()
    if not path.is_relative_to(BASE):
        raise ValueError(f"Unsafe manifest path: {rel}")
    return path

def restore(item: dict, output: pathlib.Path) -> None:
    filename = item["filename"]
    if pathlib.Path(filename).name != filename:
        raise ValueError(f"Unsafe filename: {filename}")
    dest = output / filename
    if dest.exists():
        if dest.is_file() and dest.stat().st_size == item["bytes"] and digest(dest) == item["sha256"]:
            print(f"Already verified: {dest}")
            return
        raise FileExistsError(f"Refusing to overwrite a different file: {dest}")
    parts = item.get("parts") or []
    with tempfile.NamedTemporaryFile(prefix=filename + ".", suffix=".tmp", dir=output, delete=False) as tmp:
        temp = pathlib.Path(tmp.name)
        try:
            if parts:
                for part in sorted(parts, key=lambda x: x["part"]):
                    src = checked_path(part["path"])
                    if src.stat().st_size != part["bytes"] or digest(src) != part["sha256"]:
                        raise ValueError(f"Missing or corrupt binary part: {src}")
                    with src.open("rb") as inp:
                        shutil.copyfileobj(inp, tmp, length=1024 * 1024)
            else:
                src = checked_path(filename)
                with src.open("rb") as inp:
                    shutil.copyfileobj(inp, tmp, length=1024 * 1024)
            tmp.flush()
            if temp.stat().st_size != item["bytes"] or digest(temp) != item["sha256"]:
                raise ValueError(f"Reconstructed file checksum mismatch: {filename}")
            tmp.close()
            temp.replace(dest)
        finally:
            temp.unlink(missing_ok=True)
    print(f"Verified: {dest}")

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=pathlib.Path, default=pathlib.Path("GP_Atlas_Book"))
    parser.add_argument("--volume", action="append", help="Volume code; can be repeated. Omit for every file.")
    args = parser.parse_args()
    manifest = json.loads((BASE / "manifest.json").read_text(encoding="utf-8"))
    items = [i for i in manifest["files"] if not args.volume or i.get("volume") in args.volume]
    if not items:
        parser.error("No matching volume")
    args.output.mkdir(parents=True, exist_ok=True)
    for item in items:
        if item.get("repositoryState") not in {"committed", "committed-parts"}:
            raise ValueError(f"Not yet committed: {item['filename']}")
        restore(item, args.output)
    return 0

if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
