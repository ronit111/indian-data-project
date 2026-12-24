"""
Transform external sector data into the ExternalData schema.

Exports and imports: World Bank, % of GDP.
Current account balance: RBI press releases on the balance of payments.
Reserves: the shared end-March series in src/common/rbi_reserves.py.
"""

import logging

from src.common.rbi_reserves import reserves_series

logger = logging.getLogger(__name__)

# Current account balance, % of GDP (negative = deficit), as RBI reports it for
# the full financial year. A new year fails loudly until its row is added here.
# 2024-25 and 2025-26: RBI press release 2026-2027/412, "Developments in India's
# Balance of Payments during Q4 2025-26"
# https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=62890
CAD_PCT_GDP = {
    "2018-19": -2.1,
    "2019-20": -0.9,
    "2020-21": 0.9,
    "2021-22": -1.2,
    "2022-23": -2.0,
    "2023-24": -0.7,
    "2024-25": -0.6,
    "2025-26": -0.6,
}


def calendar_to_fiscal(cal_year: str) -> str:
    y = int(cal_year)
    return f"{y}-{str(y + 1)[-2:]}"


def build_external(
    wb_exports: list[dict],
    wb_imports: list[dict],
    survey_year: str,
) -> dict:
    """
    Build external.json from World Bank trade data + Survey data.

    World Bank provides exports/imports as % of GDP; the current account
    balance and reserves come from RBI.
    """
    # Build year-indexed lookup from WB data
    exports_by_year = {p["year"]: p["value"] for p in wb_exports}
    imports_by_year = {p["year"]: p["value"] for p in wb_imports}

    # All calendar years where we have both exports and imports
    common_years = sorted(set(exports_by_year.keys()) & set(imports_by_year.keys()))

    reserves = {p["year"]: p["value"] for p in reserves_series()}
    series = []
    for cal_year in common_years:
        y = int(cal_year)
        if y < 2018:
            continue  # Keep last ~7 years for readability

        fiscal_year = calendar_to_fiscal(cal_year)
        exp_pct = exports_by_year[cal_year]
        imp_pct = imports_by_year[cal_year]

        series.append({
            "year": fiscal_year,
            "exports": round(exp_pct, 1),      # % of GDP
            "imports": round(imp_pct, 1),       # % of GDP
            "tradeBalance": round(exp_pct - imp_pct, 1),
            "cadPctGDP": CAD_PCT_GDP[fiscal_year],
            "forexReserves": round(reserves[fiscal_year]),
        })

    series.sort(key=lambda x: x["year"])

    return {
        "year": survey_year,
        "series": series,
        "source": "World Bank (exports and imports), Reserve Bank of India (current account, reserves at end-March)",
    }
