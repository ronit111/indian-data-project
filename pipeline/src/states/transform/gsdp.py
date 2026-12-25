"""
Transform curated state GSDP data into gsdp.json schema.

Source: RBI Handbook of Statistics on Indian States
"""

import logging

from src.states.sources.per_capita import PER_CAPITA_NSDP, PER_CAPITA_YEAR
from src.states.sources.population import population_lakh

logger = logging.getLogger(__name__)

POPULATION_NOTE = (
    "Lakh people on 1 October of the income year (perCapitaYear), from the official Technical Group on Population "
    "Projections (July 2020). Used as the weight for the all-state average."
)


def add_population(gsdp_data: list[dict], fiscal_year: str) -> list[dict]:
    """
    Attach the official population to each state.

    GSDP over per-person NSDP is always somewhat above the population, because NSDP
    leaves out depreciation. A ratio outside 1.05 to 1.30 means a wrong figure.
    """
    out = []
    for s in gsdp_data:
        people = population_lakh(s["id"], fiscal_year)
        if s["perCapitaNsdp"] > 0:
            ratio = s["gsdp"] * 100 / s["perCapitaNsdp"] / people
            if not 1.05 <= ratio <= 1.30:
                raise ValueError(f"{s['name']}: GSDP, income per person and population disagree ({ratio:.2f})")
        out.append({**s, "population": people})
    return out


def latest_per_capita(gsdp_data: list[dict], fiscal_year: str) -> tuple[list[dict], str]:
    """
    Use the newer income-per-person table, with the population of the same year.

    Call after add_population(), which checks each state's GSDP, income and
    population against each other for one and the same year.
    """
    if fiscal_year >= PER_CAPITA_YEAR:
        return gsdp_data, fiscal_year
    out = []
    for s in gsdp_data:
        if (s["perCapitaNsdp"] > 0) != (s["id"] in PER_CAPITA_NSDP):
            raise ValueError(f"{s['name']}: in one income table but not the other")
        out.append({
            **s,
            "perCapitaNsdp": PER_CAPITA_NSDP.get(s["id"], 0),
            "population": population_lakh(s["id"], PER_CAPITA_YEAR),
        })
    return out, PER_CAPITA_YEAR


def build_gsdp(
    curated_data: list[dict],
    data_year: str,
    base_year: str,
    history_data: list[dict] | None = None,
    gsdp_year: str = "",
    per_capita_year: str = "",
) -> dict:
    """
    Build gsdp.json from curated STATE_GSDP_DATA.

    Args:
        curated_data: List of state GSDP dicts from sources/curated.py
        data_year: Fiscal year string (e.g. "2025-26")
        base_year: Constant price base year (e.g. "2011-12")
        history_data: Optional 3-year GSDP history for top states
    """
    if not curated_data:
        logger.warning("  gsdp.json: no state data available")
        return {"year": data_year, "baseYear": base_year, "gsdpYear": gsdp_year, "perCapitaYear": per_capita_year, "states": [], "populationNote": POPULATION_NOTE, "source": "RBI Handbook of Statistics on Indian States"}
    states = sorted(curated_data, key=lambda s: s["gsdp"], reverse=True)
    logger.info(f"  gsdp.json: {len(states)} states, top = {states[0]['name']}")

    result = {
        "year": data_year,
        "baseYear": base_year,
        "gsdpYear": gsdp_year,
        "perCapitaYear": per_capita_year,
        "states": states,
        "populationNote": POPULATION_NOTE,
        "source": "RBI Handbook of Statistics on Indian States",
    }

    if history_data:
        result["gsdpHistory"] = history_data
        logger.info(f"  gsdp.json: includes {len(history_data)} states with 3-year history")

    return result
