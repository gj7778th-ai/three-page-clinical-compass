// Build-time only. Keep the deterministic caption pass after any regenerated guide, before publishing copies public/.
import { execFileSync } from "node:child_process";
export function guideCaptionsAssetsPlugin() {
  return { name: "guide-caption-preservation", apply: "build", buildStart() {
    execFileSync("python3", ["scripts/fix-guide-captions.py", "--write", "--preserve-audit"], { stdio: "inherit" });
  } };
}
