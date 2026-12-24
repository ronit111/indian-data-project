"""
Transform inflation data into the InflationData schema.

Headline and food inflation come from src/common/rbi_cpi.py (RBI, by financial
year). Core inflation is left empty: no full-year official series is wired in.

CPI-by-category (COICOP division) data is sourced from:
- MOSPI eSankhyiki API (api.mospi.gov.in/api/cpi/getCPIIndex) — primary,
  fetches monthly group-wise CPI and computes fiscal year averages.
  Covers FY 2019-20 onwards. No authentication required.
- IMF CPI dataset via DBnomics (FY 2014-15 through 2018-19) — historical
  baseline before MOSPI monthly series begins.
- Curated fallback (hardcoded) if MOSPI API is unreachable.

"""

import logging

from src.common.rbi_cpi import CPI_SOURCE, cpi_series

logger = logging.getLogger(__name__)


def calendar_to_fiscal(cal_year: str) -> str:
    y = int(cal_year)
    return f"{y}-{str(y + 1)[-2:]}"


def build_inflation(
    wb_cpi_data: list[dict],
    survey_year: str,
    mospi_cpi_by_category: list[dict] | None = None,
    wpi_data: list[dict] | None = None,
) -> dict:
    """
    Build inflation.json: RBI financial-year CPI, World Bank before 2012-13.

    Args:
        wb_cpi_data: World Bank annual CPI inflation data points.
        survey_year: Fiscal year label (e.g., "2025-26").
        mospi_cpi_by_category: Optional list of COICOP division entries from
            the MOSPI eSankhyiki API. If None, falls back to curated data.
        wpi_data: Optional WPI fiscal year data from MOSPI WPI API.
    """
    series = [
        {"period": r["year"], "cpiHeadline": r["headline"], "cpiFood": r["food"], "cpiCore": None}
        for r in cpi_series(wb_cpi_data)
    ]

    # Build CPI-by-COICOP-division data for the cost-of-living calculator.
    # Strategy: IMF data for 2014-2018, MOSPI API for 2019+, curated fallback.
    cpi_by_category = _build_cpi_by_category(mospi_cpi_by_category)
    logger.info(f"  CPI by category: {len(cpi_by_category)} divisions")

    source_parts = [
        CPI_SOURCE,
        "IMF CPI (db.nomics.world)",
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


# ── IMF historical baseline (2014-15 to 2018-19) ──────────────────────
# Source: IMF CPI dataset via DBnomics (db.nomics.world/IMF/CPI).
# Calendar year → fiscal year approximation (9 of 12 months overlap).
_IMF_BASELINE: dict[str, list[dict]] = {
    "01": [
        {"period": "2014-15", "value": 6.9},
        {"period": "2015-16", "value": 5.0},
        {"period": "2016-17", "value": 5.3},
        {"period": "2017-18", "value": 1.3},
        {"period": "2018-19", "value": 1.3},
    ],
    "04": [
        {"period": "2014-15", "value": 7.0},
        {"period": "2015-16", "value": 5.0},
        {"period": "2016-17", "value": 4.5},
        {"period": "2017-18", "value": 5.7},
        {"period": "2018-19", "value": 7.3},
    ],
    "06": [
        {"period": "2014-15", "value": 5.5},
        {"period": "2015-16", "value": 5.3},
        {"period": "2016-17", "value": 4.9},
        {"period": "2017-18", "value": 4.2},
        {"period": "2018-19", "value": 6.2},
    ],
    "07": [
        {"period": "2014-15", "value": 4.5},
        {"period": "2015-16", "value": -1.3},
        {"period": "2016-17", "value": 1.9},
        {"period": "2017-18", "value": 4.5},
        {"period": "2018-19", "value": 6.6},
    ],
    "10": [
        {"period": "2014-15", "value": 7.5},
        {"period": "2015-16", "value": 7.0},
        {"period": "2016-17", "value": 5.7},
        {"period": "2017-18", "value": 5.1},
        {"period": "2018-19", "value": 6.1},
    ],
}

# Division names (shared between IMF baseline and MOSPI data)
_DIVISION_NAMES: dict[str, str] = {
    "01": "Food & Non-Alcoholic Beverages",
    "04": "Housing, Water, Electricity, Gas",
    "06": "Health",
    "07": "Transport & Communication",
    "10": "Education",
}

# ── Curated fallback for FY 2019-20+ when MOSPI API is unreachable ────
# Source: MOSPI eSankhyiki API (fetched 2026-03-01), verified against press
# release CPI_PR_12Mar25.pdf group-wise inflation rates.
_CURATED_MOSPI_FALLBACK: dict[str, list[dict]] = {
    "01": [
        {"period": "2019-20", "value": 6.0},
        {"period": "2020-21", "value": 7.0},
        {"period": "2021-22", "value": 4.3},
        {"period": "2022-23", "value": 6.7},
        {"period": "2023-24", "value": 7.0},
        {"period": "2024-25", "value": 7.1},
    ],
    "04": [
        {"period": "2019-20", "value": 4.5},
        {"period": "2020-21", "value": 3.2},
        {"period": "2021-22", "value": 3.7},
        {"period": "2022-23", "value": 4.3},
        {"period": "2023-24", "value": 3.9},
        {"period": "2024-25", "value": 2.7},
    ],
    "06": [
        {"period": "2019-20", "value": 6.3},
        {"period": "2020-21", "value": 5.4},
        {"period": "2021-22", "value": 7.5},
        {"period": "2022-23", "value": 6.0},
        {"period": "2023-24", "value": 5.6},
        {"period": "2024-25", "value": 4.1},
    ],
    "07": [
        {"period": "2019-20", "value": 2.4},
        {"period": "2020-21", "value": 10.6},
        {"period": "2021-22", "value": 10.1},
        {"period": "2022-23", "value": 5.9},
        {"period": "2023-24", "value": 1.9},
        {"period": "2024-25", "value": 2.3},
    ],
    "10": [
        {"period": "2019-20", "value": 5.5},
        {"period": "2020-21", "value": 2.3},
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
    1. IMF baseline (2014-15 to 2018-19) — always present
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
        # Start with IMF baseline
        series = list(_IMF_BASELINE.get(code, []))
        baseline_periods = {p["period"] for p in series}

        # Per-division hybrid: use API data if available for THIS division,
        # otherwise fall back to curated data for THIS division.
        api_series = mospi_by_code.get(code)
        if api_series:
            recent = api_series
            recent_source = "MOSPI eSankhyiki API (api.mospi.gov.in)"
        else:
            recent = _CURATED_MOSPI_FALLBACK.get(code)
            recent_source = "MOSPI eSankhyiki API (curated fallback, fetched 2026-03-01)"

        if recent:
            for point in recent:
                if point["period"] not in baseline_periods:
                    series.append(point)

        series.sort(key=lambda x: x["period"])

        source = f"IMF CPI (db.nomics.world) FY 2014-19 + {recent_source} FY 2019+"
        result.append({
            "division": code,
            "name": _DIVISION_NAMES[code],
            "source": source,
            "series": series,
        })

    return result
