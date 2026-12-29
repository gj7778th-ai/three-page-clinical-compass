import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";

// This audit is read-only. Missing catalogue sheets are reported, not treated
// as failures: a catalogue entry, a built source, and a deployed sheet differ.
export function auditSheetDelivery(root = process.cwd(), hiddenBundlePath) {
  const errors = [];
  const warnings = [];
  const expected = { presentations: {}, conditions: {} };
  const conditionSources = new Map();
  const counts = {};
  let shadowed = 0;
  const path = (...parts) => resolve(root, ...parts);
  const json = (file) => {
    try { return JSON.parse(readFileSync(file, "utf8")); }
    catch { errors.push(`Cannot read valid JSON: ${file}`); return null; }
  };
  const files = (dir, required = true) => {
    try { return readdirSync(dir).filter((file) => /^\d+\.json$/.test(file)).sort(); }
    catch (error) {
      if (required || error.code !== "ENOENT") errors.push(`Cannot read directory: ${dir}`);
      return [];
    }
  };
  for (const [dir, kind] of [["cardio", "presentations"], ["pres", "presentations"], ["cond", "conditions"]]) {
    const source = path("src/data", dir);
    const publicDir = path("public/data", dir);
    const list = files(source);
    const ids = new Set();
    for (const file of list) {
      const id = String(Number(file.slice(0, -5)));
      if (!Number.isSafeInteger(Number(id)) || Number(id) < 1 || ids.has(id)) {
        errors.push(`Duplicate or invalid canonical ID: ${dir}/${file}`);
        continue;
      }
      ids.add(id);
      let raw, parsed;
      try {
        raw = readFileSync(resolve(source, file));
        parsed = JSON.parse(raw.toString("utf8"));
      } catch {
        errors.push(`Cannot read valid source JSON: ${dir}/${file}`);
        continue;
      }
      const hash = createHash("sha256").update(raw).digest("hex").slice(0, 16);
      if (dir === "cond") {
        expected.conditions[id] = `hidden:${hash}`;
        conditionSources.set(id, parsed);
      } else {
        // Match syncSheetAssets: pres intentionally overrides cardio.
        if (expected.presentations[id]) shadowed++;
        expected.presentations[id] = `/data/${dir}/${file}?v=${hash}`;
        try {
          if (!raw.equals(readFileSync(resolve(publicDir, file)))) errors.push(`Public asset differs from source: ${dir}/${file}`);
        } catch { errors.push(`Missing or unreadable public asset: ${dir}/${file}`); }
      }
    }
    if (dir === "cond") {
      // The unfinished Part 5 must never be shipped via a public static path.
      for (const file of files(publicDir, false)) errors.push(`Private condition exposed as static asset: cond/${file}`);
    } else {
      const sourceFiles = new Set(list);
      for (const file of files(publicDir, list.length > 0)) {
        if (!sourceFiles.has(file)) errors.push(`Public asset has no current source: ${dir}/${file}`);
      }
    }
  }

  const manifest = json(path("src/data/sheet-manifest.json"));
  for (const [kind, catalogueFile] of [["presentations", "catalogue.json"], ["conditions", "conditions.json"]]) {
    const assets = expected[kind];
    const actual = manifest?.[kind];
    if (!actual || typeof actual !== "object" || Array.isArray(actual)) errors.push(`Missing manifest section: ${kind}`);
    else {
      for (const [id, value] of Object.entries(assets)) {
        if (actual[id] !== value) errors.push(`Missing or stale manifest: ${kind}/${id}`);
      }
      for (const id of Object.keys(actual)) {
        if (!Object.hasOwn(assets, id)) errors.push(`Manifest points to nonexistent source: ${kind}/${id}`);
      }
    }
    const catalogue = json(path("src/data", catalogueFile));
    if (!Array.isArray(catalogue)) {
      errors.push(`Invalid catalogue: ${catalogueFile}`);
      continue;
    }
    const ids = new Set();
    for (const entry of catalogue) {
      const id = String(entry?.n);
      if (!Number.isSafeInteger(entry?.n) || entry.n < 1 || ids.has(id)) errors.push(`Duplicate or invalid catalogue ID: ${kind}/${id}`);
      ids.add(id);
    }
    const built = Object.keys(assets);
    const unlisted = built.filter((id) => !ids.has(id));
    const missing = [...ids].filter((id) => !Object.hasOwn(assets, id));
    if (unlisted.length) errors.push(`Built ${kind} missing catalogue IDs: ${unlisted.join(", ")}`);
    counts[kind] = { catalogue: ids.size, built: built.length, missing: missing.length, unlisted: unlisted.length };
  }
  if (hiddenBundlePath) {
    const bundle = json(resolve(root, hiddenBundlePath));
    if (!bundle || typeof bundle !== "object" || Array.isArray(bundle)) errors.push("Invalid local private condition bundle");
    else {
      for (const [id, sheet] of conditionSources) {
        if (!isDeepStrictEqual(bundle[id], sheet)) errors.push(`Missing or stale private condition bundle record: ${id}`);
      }
      for (const id of Object.keys(bundle)) {
        if (!conditionSources.has(id)) errors.push(`Private condition bundle record has no source: ${id}`);
      }
    }
  } else {
    warnings.push("Private condition bundle not checked; GitHub source and hidden manifest markers do not prove upload or deployed availability. Provide --hidden-bundle <local conditions.json> to compare a packed/downloaded bundle.");
  }
  return { counts, shadowed, errors, warnings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== "--hidden-bundle")) {
    console.error("Usage: node scripts/audit-sheet-delivery.mjs [--hidden-bundle <local conditions.json>]");
    process.exitCode = 2;
  } else {
    const report = auditSheetDelivery(process.cwd(), args[1]);
    console.log(JSON.stringify(report, null, 2));
    if (report.errors.length > 0) process.exitCode = 1;
  }
}
