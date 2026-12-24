"""
World Health Organization data service: doctors, nurses, health spending.

WHO produces these series; the World Bank copies them, up to four years late for
India's doctors. A run that cannot read them stops, so the site keeps its last
published figures instead of losing a chart.
"""

import logging
import time

import requests

logger = logging.getLogger(__name__)

BASE_URL = "https://ghoapi.azureedge.net/api"

# our key: (WHO code, divide by). WHO counts staff per 10,000 people.
# Its bed series (WHS6_102) is left out on purpose: for India it is one count, 22.55 lakh beds,
# divided by each year's population from 2000 to 2021, so it draws a decline that nobody measured.
INDICATORS = {
    "physicians": ("HWF_0001", 10),
    "nurses": ("HWF_0006", 10),
    "health_exp_gdp": ("GHED_CHEGDP_SHA2011", 1),
    "health_exp_pc": ("GHED_CHE_pc_US_SHA2011", 1),
    "oop_health": ("GHED_OOPSCHE_SHA2011", 1),
    "govt_health_exp": ("GHED_GGHE-DGDP_SHA2011", 1),
}


def _get(code: str, where: str) -> list[dict]:
    for attempt in range(1, 4):
        try:
            resp = requests.get(f"{BASE_URL}/{code}", params={"$filter": where}, timeout=60)
            resp.raise_for_status()
            return resp.json()["value"]
        except (requests.RequestException, ValueError, KeyError) as err:
            if attempt == 3:
                raise RuntimeError(f"WHO series {code} could not be read: {err}") from err
            time.sleep(2 * attempt)
    return []


def to_series(rows: list[dict], divide_by: int, start_year: int = 2000) -> list[dict]:
    points = {r["TimeDim"]: r["NumericValue"] for r in rows if r.get("NumericValue") is not None}
    return [{"year": str(y), "value": round(points[y] / divide_by, 3)}
            for y in sorted(points) if y >= start_year]


def fetch_india() -> dict[str, list[dict]]:
    out = {}
    for key, (code, divide_by) in INDICATORS.items():
        out[key] = to_series(_get(code, "SpatialDim eq 'IND'"), divide_by)
        if len(out[key]) < 3:
            raise RuntimeError(f"WHO series {code} has only {len(out[key])} points for India")
        logger.info(f"  WHO {code}: {len(out[key])} points to {out[key][-1]['year']}")
    return out


def fetch_world_physicians() -> dict:
    """WHO's latest worldwide figure for doctors, per 1,000 people."""
    series = to_series(_get("HWF_0001", "SpatialDimType eq 'GLOBAL'"), 10)
    if not series:
        raise RuntimeError("WHO has no worldwide figure for doctors")
    return series[-1]
