"""
Build fiscal-health.json: deficit and debt as a share of each state's GSDP.

Source: RBI Handbook of Statistics on Indian States, Tables 21, 160 and 172
"""

import logging

logger = logging.getLogger(__name__)


def fiscal_ratios(fiscal_data: list[dict], gsdp_data: list[dict]) -> list[dict]:
    """Rupee totals over same-year GSDP. A state without GSDP is left out, never 0."""
    gsdp = {s["id"]: s["gsdp"] for s in gsdp_data if s["gsdp"] > 0}
    return [
        {
            "id": s["id"],
            "name": s["name"],
            "fiscalDeficitPctGsdp": round(s["deficitCrore"] / gsdp[s["id"]] * 100, 1),
            "debtToGsdp": round(s["liabilitiesCrore"] / gsdp[s["id"]] * 100, 1),
        }
        for s in fiscal_data
        if s["id"] in gsdp
    ]


def build_fiscal_health(ratios: list[dict], data_year: str) -> dict:
    states = sorted(ratios, key=lambda s: s["debtToGsdp"], reverse=True)
    logger.info(f"  fiscal-health.json: {len(states)} states")

    return {
        "year": data_year,
        "states": states,
        "source": "RBI Handbook of Statistics on Indian States",
    }
