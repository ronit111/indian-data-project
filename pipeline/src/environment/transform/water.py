"""
Transform CWC reservoir storage + CGWB groundwater data into water.json.
"""

import logging

logger = logging.getLogger(__name__)


def groundwater_class(stage_pct: float) -> str:
    """CGWB's own bands (National Compilation 2025, section 2.1.1.11)."""
    if stage_pct > 100:
        return "Over-Exploited"
    if stage_pct > 90:
        return "Critical"
    if stage_pct > 70:
        return "Semi-Critical"
    return "Safe"


def build_water(
    cwc_storage: list[dict],
    cwc_all_india: dict,
    bulletin_date: str,
    cgwb_states: list[dict],
    cgwb_national: dict,
    year: str,
) -> dict:
    groundwater = [
        {
            "id": s["id"],
            "name": s["name"],
            "stagePct": round(s["stagePct"], 1),
            "stage": groundwater_class(s["stagePct"]),
        }
        for s in cgwb_states
    ]
    capacity = cwc_all_india["capacityBCM"]

    logger.info(f"  Water: {len(cwc_storage)} regions, {len(groundwater)} groundwater states")

    return {
        "year": year,
        "reservoirAsOn": bulletin_date,
        "reservoirAllIndia": {
            "storagePct": round(cwc_all_india["storageBCM"] / capacity * 100, 1),
            "lastYearPct": round(cwc_all_india["lastYearBCM"] / capacity * 100, 1),
            "normalPct": round(cwc_all_india["normalBCM"] / capacity * 100, 1),
            "capacityBCM": capacity,
        },
        "reservoirStorage": [
            {**r, **{k: round(r[k], 1) for k in ("storagePct", "lastYearPct", "normalPct")}}
            for r in cwc_storage
        ],
        "groundwaterYear": "2025",
        "groundwaterNational": cgwb_national,
        "groundwaterStage": groundwater,
        "source": f"CWC Reservoir Storage Bulletin ({bulletin_date}) + CGWB Dynamic Ground Water Resources 2025",
    }
