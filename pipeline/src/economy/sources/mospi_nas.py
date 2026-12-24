"""
MOSPI NAS (National Accounts Statistics) API wrapper.

Fetches GDP and GVA data from api.mospi.gov.in/api/nas/getNASData.
Every current figure (growth, levels, sectors) uses the 2022-23 base. The 2011-12
base is read only for the growth history the new base does not cover; MoSPI has not
published a back series, so the two are never joined.

NAS indicator codes:
  1 = Gross Value Added (by industry)
  2 = Net Taxes on Products
  3 = Taxes on Products
  4 = Subsidies on Products
  5 = Gross Domestic Product (aggregate)

Source: MOSPI eSankhyiki NAS API
"""

import logging
from typing import Any

from src.common.mospi_client import fetch

logger = logging.getLogger(__name__)

# Revision priority: prefer the most final estimate for each year.
# NAS returns multiple revisions per year; we keep the best one.
_REVISION_PRIORITY = {
    "Final Estimates": 0,
    "Third Revised Estimates": 1,
    "Second Revised Estimates": 2,
    "First Revised Estimates": 3,
    "Provisional Estimates": 4,
    "Second Advance Estimates": 5,
    "First Advance Estimates": 6,
}


def _best_revision(records: list[dict], year: str) -> dict | None:
    """Pick the most final revision for a given year."""
    year_records = [r for r in records if r.get("year") == year]
    if not year_records:
        return None
    year_records.sort(
        key=lambda r: _REVISION_PRIORITY.get(r.get("revision", ""), 99)
    )
    return year_records[0]


BASE_YEAR = "2022-23"
OLD_BASE_YEAR = "2011-12"

NAS_SOURCE = "MoSPI, National Accounts Statistics 2026 (2022-23 base, revised 31 August 2026)"
NAS_SOURCE_URL = (
    "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/sep/"
    "doc_9759_20260901_14422101.pdf"
)

# Published levels, Rs crore, used when the API is unreachable.
# Same release as NAS_SOURCE. {year: (current prices, constant 2022-23 prices)}
_GDP_PUBLISHED = {
    "2022-23": (26177001, 26177001),
    "2023-24": (29073287, 28094358),
    "2024-25": (31798524, 30115428),
    "2025-26": (34536796, 32470100),
}

# Real GDP growth on the 2011-12 base, for years before the new base begins.
# MoSPI NAS API (base_year=2011-12), most final estimate of each year.
_OLD_BASE_GROWTH = {
    "2012-13": 5.5, "2013-14": 6.5, "2014-15": 7.2, "2015-16": 8.0,
    "2016-17": 8.3, "2017-18": 6.8, "2018-19": 6.5, "2019-20": 3.9,
    "2020-21": -5.8, "2021-22": 9.7, "2022-23": 7.6,
}

# Real GVA at 2022-23 prices, Rs crore, 2022-23 to 2025-26, then nominal GVA in
# 2025-26. Same release. Keys are the API's industry names.
_GVA_PUBLISHED = {
    "Agriculture, Livestock, Forestry and Fishing": ([4744554, 4872239, 5074193, 5240222], 5713629),
    "Mining and Quarrying": ([506017, 510661, 579349, 620560], 594023),
    "Manufacturing": ([3482848, 3854479, 4239607, 4612111], 4670561),
    "Electricity, Gas, Water Supply & Other Utility Services": ([590956, 660193, 678703, 693068], 819870),
    "Construction": ([2112811, 2318022, 2470650, 2648587], 2632585),
    "Trade, Hotels, Transport, Communication & Services Related to Broadcasting": ([3264481, 3640930, 3895688, 4335333], 4491053),
    "Financial, Real Estate & Professional Services": ([6045177, 6446738, 7025521, 7765987], 8336609),
    "Public Administration, Defence & Other Services": ([3076292, 3289390, 3458058, 3674461], 4136361),
}


def _growth(levels: dict[str, float]) -> list[dict[str, Any]]:
    years = sorted(levels)
    return [
        {"year": b, "value": round((levels[b] / levels[a] - 1) * 100, 1)}
        for a, b in zip(years, years[1:])
    ]


def _fetch_gdp(base_year: str) -> dict[str, dict[str, float]]:
    records = fetch("nas", {
        "base_year": base_year,
        "series": "Current",
        "frequency_code": "Annually",
        "indicator_code": "5",  # GDP
    }) or []
    levels = {}
    for year in {r.get("year", "") for r in records}:
        best = _best_revision(records, year)
        if best and best.get("current_price") and best.get("constant_price"):
            levels[year] = {
                "current_price": float(best["current_price"]),
                "constant_price": float(best["constant_price"]),
            }
    return levels


def fetch_gdp_levels(last_year: str) -> dict[str, dict[str, float]]:
    """GDP at current and constant prices on the 2022-23 base, up to last_year."""
    levels = {y: v for y, v in _fetch_gdp(BASE_YEAR).items() if y <= last_year}
    if last_year not in levels:
        logger.warning("  NAS GDP: API unavailable, using the published release")
        levels = {
            y: {"current_price": c, "constant_price": k}
            for y, (c, k) in _GDP_PUBLISHED.items() if y <= last_year
        }
    if last_year not in levels:
        raise RuntimeError(f"No 2022-23 base GDP for {last_year}")
    return levels


def gdp_growth(levels: dict[str, dict[str, float]]) -> list[dict[str, Any]]:
    """Real GDP growth, computed from the 2022-23 base levels."""
    return _growth({y: v["constant_price"] for y, v in levels.items()})


def fetch_old_base_growth() -> list[dict[str, Any]]:
    """Real GDP growth on the 2011-12 base, up to the year the new base begins."""
    levels = {
        y: v["constant_price"]
        for y, v in _fetch_gdp(OLD_BASE_YEAR).items() if y <= BASE_YEAR
    }
    if BASE_YEAR not in levels:
        logger.warning("  NAS 2011-12 base: API unavailable, using stored growth rates")
        return [{"year": y, "value": v} for y, v in _OLD_BASE_GROWTH.items()]
    return _growth(levels)


def fetch_sectoral_gva(last_year: str) -> tuple[dict[str, dict[str, float]], dict[str, float]]:
    """
    GVA by industry on the 2022-23 base.

    Returns (real, nominal): real is {industry: {year: Rs crore}} for every year up
    to last_year; nominal is {industry: Rs crore} for last_year.
    """
    records = fetch("nas", {
        "base_year": BASE_YEAR,
        "series": "Current",
        "frequency_code": "Annually",
        "indicator_code": "1",  # GVA by industry
    }) or []
    # Industry totals only: rows with a sub-industry or institutional sector are parts of them
    records = [
        r for r in records
        if r.get("industry") in _GVA_PUBLISHED
        and not r.get("subindustry") and not r.get("institutional_sector")
        and r.get("year", "") <= last_year
    ]
    years = sorted({r["year"] for r in records})
    real: dict[str, dict[str, float]] = {}
    nominal: dict[str, float] = {}
    for industry in _GVA_PUBLISHED:
        rows = [r for r in records if r["industry"] == industry]
        for year in years:
            best = _best_revision(rows, year)
            if best:
                real.setdefault(industry, {})[year] = float(best["constant_price"])
                if year == last_year:
                    nominal[industry] = float(best["current_price"])
    complete = len(nominal) == len(_GVA_PUBLISHED) and all(
        sorted(v) == years for v in real.values()
    )
    if not complete:
        logger.warning("  NAS GVA: API unavailable or incomplete, using the published release")
        published = sorted(_GDP_PUBLISHED)
        if last_year != published[-1]:
            raise RuntimeError(f"No 2022-23 base GVA for {last_year}")
        real = {k: dict(zip(published, v[0])) for k, v in _GVA_PUBLISHED.items()}
        nominal = {k: v[1] for k, v in _GVA_PUBLISHED.items()}
    return real, nominal
