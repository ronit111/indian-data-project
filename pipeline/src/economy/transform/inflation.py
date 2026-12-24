"""
Transform inflation data into the InflationData schema.

Headline and food inflation come from src/common/rbi_cpi.py (RBI, by financial
year). Core inflation is left empty: no full-year official series is wired in.

CPI-by-category (COICOP division) data is sourced from:
- MOSPI eSankhyiki API (api.mospi.gov.in/api/cpi/getCPIIndex): monthly
  group-wise CPI, averaged by financial year. Read on every run from 2019-20;
  2014-15 to 2018-19 are stored below, from the same API.
- Curated fallback (hardcoded) if MOSPI API is unreachable.

"""

import logging

from src.common.rbi_cpi import CPI_SOURCE, cpi_series

logger = logging.getLogger(__name__)


def calendar_to_fiscal(cal_year: str) -> str:
    y = int(cal_year)
    return f"{y}-{str(y + 1)[-2:]}"


def build_inflation(
    survey_year: str,
    mospi_cpi_by_category: list[dict] | None = None,
    wpi_data: list[dict] | None = None,
) -> dict:
    """
    Build inflation.json: RBI financial-year CPI.

    Args:
        survey_year: Fiscal year label (e.g., "2025-26").
        mospi_cpi_by_category: Optional list of COICOP division entries from
            the MOSPI eSankhyiki API. If None, falls back to curated data.
        wpi_data: Optional WPI fiscal year data from MOSPI WPI API.
    """
    series = [
        {"period": r["year"], "cpiHeadline": r["headline"], "cpiFood": r["food"], "cpiCore": None}
        for r in cpi_series()
    ]

    # Build CPI-by-COICOP-division data for the cost-of-living calculator.
    # Strategy: stored MOSPI history for 2014-2018, MOSPI API for 2019+, curated fallback.
    cpi_by_category = _build_cpi_by_category(mospi_cpi_by_category)
    logger.info(f"  CPI by category: {len(cpi_by_category)} divisions")

    source_parts = [
        CPI_SOURCE,
    ]
    if mospi_cpi_by_category:
        source_parts.append("MOSPI eSankhyiki CPI API (api.mospi.gov.in)")
    if wpi_data:
        source_parts.append("MOSPI eSankhyiki WPI API (api.mospi.gov.in)")
    source = " + ".join(source_parts)

    result = {
        "year": survey_year,
        "targetBand": {"lower": 2, "upper": 6},
        "series": series,
        "cpiByCategory": cpi_by_category,
        "source": source,
    }

    # Add WPI series if available (new indicator from MOSPI WPI API)
    if wpi_data:
        result["wpiSeries"] = wpi_data
        logger.info(f"  WPI series: {len(wpi_data)} fiscal years added")

    return result


# ── MoSPI history (2014-15 to 2018-19) ────────────────────────────────
# Source: the same MoSPI CPI API and the same method as sources/mospi.py: the
# average of the 12 monthly year-on-year rates, base 2012, All India, Combined.
# Kept here because these years no longer change (read 24 December 2026).
_MOSPI_HISTORY: dict[str, list[dict]] = {
    "01": [
        {"period": "2014-15", "value": 6.6},
        {"period": "2015-16", "value": 5.1},
        {"period": "2016-17", "value": 4.5},
        {"period": "2017-18", "value": 2.2},
        {"period": "2018-19", "value": 0.7},
    ],
    "04": [
        {"period": "2014-15", "value": 7.0},
        {"period": "2015-16", "value": 4.9},
        {"period": "2016-17", "value": 5.2},
        {"period": "2017-18", "value": 6.5},
        {"period": "2018-19", "value": 6.8},
    ],
    "06": [
        {"period": "2014-15", "value": 5.2},
        {"period": "2015-16", "value": 5.4},
        {"period": "2016-17", "value": 4.6},
        {"period": "2017-18", "value": 4.4},
        {"period": "2018-19", "value": 7.1},
    ],
    "07": [
        {"period": "2014-15", "value": 2.5},
        {"period": "2015-16", "value": 0.4},
        {"period": "2016-17", "value": 3.1},
        {"period": "2017-18", "value": 2.7},
        {"period": "2018-19", "value": 5.2},
    ],
    "10": [
        {"period": "2014-15", "value": 7.2},
        {"period": "2015-16", "value": 6.3},
        {"period": "2016-17", "value": 5.3},
        {"period": "2017-18", "value": 4.5},
        {"period": "2018-19", "value": 6.6},
    ],
}

# Division names (shared by every source below)
_DIVISION_NAMES: dict[str, str] = {
    "01": "Food & Non-Alcoholic Beverages",
    "04": "Housing, Water, Electricity, Gas",
    "06": "Health",
    "07": "Transport & Communication",
    "10": "Education",
}

# ── Curated fallback for FY 2019-20+ when MOSPI API is unreachable ────
# Source: MOSPI eSankhyiki API (read 25 December 2026).
_CURATED_MOSPI_FALLBACK: dict[str, list[dict]] = {
    "01": [
        {"period": "2019-20", "value": 6.0},
        {"period": "2020-21", "value": 7.4},
        {"period": "2021-22", "value": 4.3},
        {"period": "2022-23", "value": 6.7},
        {"period": "2023-24", "value": 7.0},
        {"period": "2024-25", "value": 6.7},
    ],
    "04": [
        {"period": "2019-20", "value": 4.5},
        {"period": "2020-21", "value": 3.2},
        {"period": "2021-22", "value": 3.7},
        {"period": "2022-23", "value": 4.3},
        {"period": "2023-24", "value": 3.9},
        {"period": "2024-25", "value": 2.8},
    ],
    "06": [
        {"period": "2019-20", "value": 6.3},
        {"period": "2020-21", "value": 5.1},
        {"period": "2021-22", "value": 7.5},
        {"period": "2022-23", "value": 6.0},
        {"period": "2023-24", "value": 5.6},
        {"period": "2024-25", "value": 4.1},
    ],
    "07": [
        {"period": "2019-20", "value": 2.4},
        {"period": "2020-21", "value": 9.8},
        {"period": "2021-22", "value": 10.1},
        {"period": "2022-23", "value": 5.9},
        {"period": "2023-24", "value": 1.9},
        {"period": "2024-25", "value": 2.4},
    ],
    "10": [
        {"period": "2019-20", "value": 5.5},
        {"period": "2020-21", "value": 2.8},
        {"period": "2021-22", "value": 2.9},
        {"period": "2022-23", "value": 5.3},
        {"period": "2023-24", "value": 5.2},
        {"period": "2024-25", "value": 3.9},
    ],
}


def _build_cpi_by_category(mospi_data: list[dict] | None = None) -> list[dict]:
    """
    Build CPI-by-COICOP-division array.

    Merges three data sources in order:
    1. Stored MOSPI history (2014-15 to 2018-19) — always present
    2. MOSPI eSankhyiki API (2019-20+) — if pipeline fetched successfully
    3. Curated fallback (2019-20+) — if MOSPI API was unreachable

    The resulting series for each division is continuous from 2014-15 to present.
    """
    # Index MOSPI API data by division code for fast lookup
    mospi_by_code: dict[str, list[dict]] = {}
    if mospi_data:
        for entry in mospi_data:
            mospi_by_code[entry["division"]] = entry["series"]

    result: list[dict] = []
    for code in ["01", "04", "06", "07", "10"]:
        # Start with the stored history
        series = list(_MOSPI_HISTORY.get(code, []))
        baseline_periods = {p["period"] for p in series}

        # Per-division hybrid: use API data if available for THIS division,
        # otherwise fall back to curated data for THIS division.
        api_series = mospi_by_code.get(code)
        if api_series:
            recent = api_series
            recent_source = "MOSPI eSankhyiki API (api.mospi.gov.in)"
        else:
            recent = _CURATED_MOSPI_FALLBACK.get(code)
            recent_source = "MOSPI eSankhyiki API (curated fallback, read 2026-12-25)"

        if recent:
            for point in recent:
                if point["period"] not in baseline_periods:
                    series.append(point)

        series.sort(key=lambda x: x["period"])

        source = recent_source
        result.append({
            "division": code,
            "name": _DIVISION_NAMES[code],
            "source": source,
            "series": series,
        })

    return result
