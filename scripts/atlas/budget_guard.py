"""Fail-closed preflight for GP Atlas + Exam Studio scheduled paid generation.
This checks configuration only; it is NOT a billing-ledger or a provider-enforced cap.
"""
import json
from pathlib import Path

MONTHLY_LIMIT_USD = 25.0
CONFIG = Path(__file__).with_name("config.json")

def check(config):
    if config.get("monthly_combined_budget_usd") is not None:
        assert float(config["monthly_combined_budget_usd"]) >= 0, "invalid configured budget"
    assert config.get("schedule_enabled") is False, "legacy scheduled paid pipeline must be disabled"
    assert config.get("paid_automation_enabled") is False, "paid agents must remain disabled"
    assert float(config.get("max_cost_usd_per_run", 9999)) <= 0.02, "legacy per-run estimated spend cap too high"
    assert int(config.get("hard_max_per_run", 9999)) <= 5, "legacy batch size too high"
    return True

if __name__ == "__main__":
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    check(cfg)
    print("PASS: paid generation disabled; no model calls or scheduled paid generation permitted. Validation-only workflow allowed.")
