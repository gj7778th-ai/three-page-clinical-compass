"""Refresh only explicitly consolidated high-priority recovery sheets."""
import json, pathlib, hashlib, subprocess, sys
root=pathlib.Path(".")
targets={1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,25,26,27,28,29,30,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,78,79,237,239,822,823,824,825,827,828,830,831,832,833,836,837,838,839,840,841,842,843,844,893,972,976,979,1021,1121,1122,1123,1124,1125,1126,1127,1128,1793,1817,1818,1824,1826,1894,2070,2211,2369}
for manifest in sorted((root/"drafts/clinical-audit").glob("*/manifest.json")):
    for row in json.loads(manifest.read_text())["records"]:
        n=int(row["displayNumber"][1:])
        if n not in targets: continue
        if hashlib.sha256((root/row["source"]).read_bytes()).hexdigest()==row["sha256"]: continue
        out=f"audit-output/recovery-{n}"
        subprocess.run([sys.executable,"scripts/clinical-audit/stage_display_batch.py","--start",str(n),"--end",str(n),"--out",out],check=True)
        subprocess.run([sys.executable,"scripts/clinical-audit/refresh_manifest_entry.py",str(manifest.parent),out],check=True)

# Review-only targeted batch runs after source refresh; never promotes draft edits.
subprocess.run([sys.executable,"scripts/clinical-audit/next_100_adaptive_review.py"],check=True)

subprocess.run([sys.executable,"scripts/clinical-audit/next_100_adaptive_review_batch2.py"],check=True)

subprocess.run([sys.executable,"scripts/clinical-audit/next_100_adaptive_review_batch3.py"],check=True)

subprocess.run([sys.executable,"scripts/clinical-audit/next_200_adaptive_review_batch4.py"],check=True)

subprocess.run([sys.executable,"scripts/clinical-audit/next_200_adaptive_review_batch5.py"],check=True)

subprocess.run([sys.executable,"scripts/clinical-audit/next_200_adaptive_review_batch6.py"],check=True)

subprocess.run([sys.executable,"scripts/clinical-audit/next_200_adaptive_review_batch7.py"],check=True)

subprocess.run([sys.executable,"scripts/clinical-audit/next_200_adaptive_review_batch8.py"],check=True)

subprocess.run([sys.executable,"scripts/clinical-audit/next_200_adaptive_review_batch9.py"],check=True)

subprocess.run([sys.executable,"scripts/clinical-audit/next_200_adaptive_review_batch10.py"],check=True)

subprocess.run([sys.executable,"scripts/clinical-audit/next_226_adaptive_review_batch11.py"],check=True)
