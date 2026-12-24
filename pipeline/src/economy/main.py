"""
Economic Survey Data Pipeline — main entry point.

Stages:
  1. FETCH   — MOSPI NAS/WPI APIs (primary) + World Bank API (fallback) + curated Survey data
  2. TRANSFORM — Build output schemas from raw data
  3. VALIDATE — Pydantic model checks
  4. PUBLISH — Write JSON to public/data/economy/

Data source priority:
  - GDP and sectoral GVA: MoSPI NAS API, 2022-23 base → the same release's published
    figures if the API is down. Never the World Bank, whose series is on another base.
  - CPI inflation: World Bank (headline) + MOSPI CPI (by category)
  - WPI inflation: MOSPI WPI API (new indicator)
  - Fiscal: Curated from Budget/Survey documents
  - External: World Bank (exports/imports)
"""

import logging
import sys
from datetime import date
from pathlib import Path

# Set up path so we can import our modules
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from src.economy.sources.mospi import fetch_cpi_by_category
from src.economy.sources.mospi_nas import (
    NAS_SOURCE,
    fetch_gdp_levels,
    fetch_old_base_growth,
    fetch_sectoral_gva,
    gdp_growth,
)
from src.economy.sources.mospi_wpi import fetch_wpi_annual
from src.economy.sources.world_bank import fetch_multiple
from src.economy.transform.gdp import build_gdp_growth
from src.economy.transform.inflation import build_inflation
from src.economy.transform.fiscal import build_fiscal
from src.economy.transform.external import build_external
from src.economy.transform.sectors import build_sectors
from src.economy.validate.schemas import (
    EconomicIndicator,
    EconomySummary,
    ExternalData,
    FiscalData,
    GDPGrowthData,
    IndicatorsData,
    InflationData,
    SectorsData,
    TimeSeriesPoint,
)
from src.publish.writer import publish_all

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("economy-pipeline")

SURVEY_YEAR = "2025-26"
SOURCE_URL = "https://www.indiabudget.gov.in/economicsurvey/"
# The page headline is the year before the survey year. See the note in OutlookSection
# for the survey year itself.
HEADLINE_GROWTH_YEAR = "2024-25"
POPULATION = 1_460_000_000  # 2025 estimate (UN WPP 2024 revision: ~146 crore)


def run_economy_pipeline():
    logger.info("=" * 60)
    logger.info(f"Economic Survey Pipeline — {SURVEY_YEAR}")
    logger.info("=" * 60)

    # ── Stage 1: FETCH ──────────────────────────────────────────
    logger.info("Stage 1: FETCH")

    # 1a. MOSPI NAS — GDP growth + levels + sectoral GVA (primary)
    logger.info("  Fetching MOSPI NAS (GDP, GVA)...")
    gdp_levels = fetch_gdp_levels(SURVEY_YEAR)
    old_base_growth = fetch_old_base_growth()
    gva_real, gva_nominal = fetch_sectoral_gva(SURVEY_YEAR)

    # 1b. MOSPI WPI — wholesale price inflation (new indicator)
    logger.info("  Fetching MOSPI WPI...")
    wpi_data = fetch_wpi_annual(start_year=2014)
    if wpi_data:
        logger.info(f"  WPI: {len(wpi_data)} fiscal years")
    else:
        logger.info("  WPI: unavailable")

    # 1c. World Bank — primary for exports/imports/population
    logger.info("  Fetching World Bank indicators...")
    wb_data = fetch_multiple(
        [
            "inflation_cpi",
            "exports_pct_gdp",
            "imports_pct_gdp",
            "agri_va_pct_gdp",
            "industry_va_pct_gdp",
            "services_va_pct_gdp",
            "current_account_pct_gdp",
            "population",
            "gdp_current_usd",
        ],
        start_year=2000,
        end_year=2025,
    )

    for key, data in wb_data.items():
        logger.info(f"  WB {key}: {len(data)} data points")

    # ── Stage 2: TRANSFORM ──────────────────────────────────────
    logger.info("Stage 2: TRANSFORM")

    # 2a. GDP Growth
    gdp_growth_data = build_gdp_growth(
        gdp_growth(gdp_levels), old_base_growth, SURVEY_YEAR, NAS_SOURCE
    )
    growth_by_year = {p["year"]: p["value"] for p in gdp_growth_data["series"]}
    logger.info(f"  gdp-growth.json: {growth_by_year}")

    # 2b. Inflation (+ MOSPI group-wise CPI for cost-of-living calculator)
    logger.info("  Fetching MOSPI eSankhyiki CPI by category...")
    mospi_cpi = fetch_cpi_by_category(start_fy="2019-20")
    if mospi_cpi:
        logger.info(f"  MOSPI CPI: {len(mospi_cpi)} COICOP divisions fetched from API")
    else:
        logger.info("  MOSPI CPI: API unavailable, using curated fallback")
    inflation_data = build_inflation(
        wb_data.get("inflation_cpi", []), SURVEY_YEAR, mospi_cpi, wpi_data
    )
    logger.info(f"  inflation.json: {len(inflation_data['series'])} data points")

    # 2c. Fiscal (curated from Survey/Budget documents)
    fiscal_data = build_fiscal(SURVEY_YEAR)
    logger.info(f"  fiscal.json: {len(fiscal_data['series'])} data points")

    # 2d. External Sector
    external_data = build_external(
        wb_data.get("exports_pct_gdp", []),
        wb_data.get("imports_pct_gdp", []),
        SURVEY_YEAR,
    )
    logger.info(f"  external.json: {len(external_data['series'])} data points")

    # 2e. Sectors
    nominal_gdp_rs_crore = round(gdp_levels[SURVEY_YEAR]["current_price"])
    sectors_data = build_sectors(
        gva_real, gva_nominal, nominal_gdp_rs_crore, SURVEY_YEAR, NAS_SOURCE
    )
    logger.info(f"  sectors.json: {len(sectors_data['sectors'])} sectors")

    # 2f. Summary (hub page card)
    # Get latest population from WB or use estimate
    pop_data = wb_data.get("population", [])
    population = int(pop_data[-1]["value"]) if pop_data else POPULATION

    gdp_usd = wb_data.get("gdp_current_usd", [])
    nominal_gdp_usd = gdp_usd[-1]["value"] if gdp_usd else 3_900_000_000_000  # ~$3.9T

    summary_data = {
        "year": SURVEY_YEAR,
        "surveyDate": "2026-01-29",
        "realGDPGrowth": growth_by_year[HEADLINE_GROWTH_YEAR],
        "nominalGDP": nominal_gdp_rs_crore,
        "projectedGrowthLow": growth_by_year[SURVEY_YEAR],
        "projectedGrowthHigh": growth_by_year[SURVEY_YEAR],
        "cpiInflation": inflation_data["series"][-1]["cpiHeadline"],
        "fiscalDeficitPercentGDP": 4.4,
        "currentAccountDeficitPercentGDP": external_data["series"][-1]["cadPctGDP"],
        "population": population,
        "perCapitaGDP": round(nominal_gdp_rs_crore * 1e7 / population),  # Rs per person
        "lastUpdated": date.today().isoformat(),
        "source": SOURCE_URL,
    }
    logger.info("  summary.json: built from Survey + World Bank data")

    # 2g. Indicators (comprehensive collection for explorer page)
    indicators = _build_indicators(wb_data, gdp_growth_data, inflation_data, fiscal_data)
    indicators_data = {
        "year": SURVEY_YEAR,
        "indicators": indicators,
    }
    logger.info(f"  indicators.json: {len(indicators)} indicators")

    # ── Stage 3: VALIDATE ──────────────────────────────────────
    logger.info("Stage 3: VALIDATE")
    errors = []

    validations = [
        ("summary.json", EconomySummary, summary_data),
        ("gdp-growth.json", GDPGrowthData, gdp_growth_data),
        ("inflation.json", InflationData, inflation_data),
        ("fiscal.json", FiscalData, fiscal_data),
        ("external.json", ExternalData, external_data),
        ("sectors.json", SectorsData, sectors_data),
        ("indicators.json", IndicatorsData, indicators_data),
    ]

    for name, model, data in validations:
        try:
            model(**data)
            logger.info(f"  {name} ✓")
        except Exception as e:
            errors.append(f"{name}: {e}")
            logger.error(f"  {name} FAILED: {e}")

    if errors:
        logger.error(f"Validation failed with {len(errors)} error(s):")
        for err in errors:
            logger.error(f"  - {err}")
        sys.exit(1)

    # ── Stage 4: PUBLISH ──────────────────────────────────────
    logger.info("Stage 4: PUBLISH")
    outputs = {
        f"economy/{SURVEY_YEAR}/summary.json": summary_data,
        f"economy/{SURVEY_YEAR}/gdp-growth.json": gdp_growth_data,
        f"economy/{SURVEY_YEAR}/inflation.json": inflation_data,
        f"economy/{SURVEY_YEAR}/fiscal.json": fiscal_data,
        f"economy/{SURVEY_YEAR}/external.json": external_data,
        f"economy/{SURVEY_YEAR}/sectors.json": sectors_data,
        f"economy/{SURVEY_YEAR}/indicators.json": indicators_data,
    }

    paths = publish_all(outputs)
    # Provenance sidecar: recomputes integrity checks against the
    # JSONs just published; a failing check aborts the run (fail-closed).
    from src.publish.provenance import publish_provenance
    publish_provenance("economy", SURVEY_YEAR)
    logger.info(f"Published {len(paths)} files")

    logger.info("=" * 60)
    logger.info("Economy pipeline complete!")
    logger.info("=" * 60)


def _build_indicators(
    wb_data: dict,
    gdp_growth: dict,
    inflation: dict,
    fiscal: dict,
) -> list[dict]:
    """Build the comprehensive indicators collection for the Explorer page."""
    indicators = []

    # GDP growth: one entry per base year, so the two are never drawn as one series
    indicators.append({
        "id": "gdp-growth",
        "name": "Real GDP Growth Rate",
        "category": "growth",
        "unit": "percent",
        "series": gdp_growth["series"],
        "source": gdp_growth["source"],
    })
    earlier = gdp_growth["earlierSeries"]
    indicators.append({
        "id": "gdp-growth-2011-12-base",
        "name": "Real GDP Growth Rate, to 2022-23 (old 2011-12 base)",
        "category": "growth",
        "unit": "percent",
        "series": earlier["series"],
        "source": earlier["source"],
    })

    # CPI Inflation
    indicators.append({
        "id": "cpi-inflation",
        "name": "CPI Inflation (Annual Average)",
        "category": "prices",
        "unit": "percent",
        "series": [{"year": s["period"], "value": s["cpiHeadline"]} for s in inflation["series"]],
        "source": inflation["source"],
    })

    # Fiscal deficit
    indicators.append({
        "id": "fiscal-deficit",
        "name": "Fiscal Deficit (% of GDP)",
        "category": "fiscal",
        "unit": "percent",
        "series": [{"year": s["year"], "value": s["fiscalDeficitPctGDP"]} for s in fiscal["series"]],
        "source": fiscal["source"],
    })

    # Revenue deficit
    indicators.append({
        "id": "revenue-deficit",
        "name": "Revenue Deficit (% of GDP)",
        "category": "fiscal",
        "unit": "percent",
        "series": [{"year": s["year"], "value": s["revenueDeficitPctGDP"]} for s in fiscal["series"]],
        "source": fiscal["source"],
    })

    # World Bank indicators - convert calendar years to fiscal years
    wb_indicator_configs = [
        ("exports-pct-gdp", "Exports (% of GDP)", "external", "percent", "exports_pct_gdp"),
        ("imports-pct-gdp", "Imports (% of GDP)", "external", "percent", "imports_pct_gdp"),
        ("agri-va-pct-gdp", "Agriculture Value Added (% of GDP)", "growth", "percent", "agri_va_pct_gdp"),
        ("industry-va-pct-gdp", "Industry Value Added (% of GDP)", "growth", "percent", "industry_va_pct_gdp"),
        ("services-va-pct-gdp", "Services Value Added (% of GDP)", "growth", "percent", "services_va_pct_gdp"),
    ]

    for ind_id, name, category, unit, wb_key in wb_indicator_configs:
        raw = wb_data.get(wb_key, [])
        if not raw:
            continue
        from src.economy.transform.external import calendar_to_fiscal
        series = [
            {"year": calendar_to_fiscal(p["year"]), "value": round(p["value"], 1)}
            for p in raw
        ]
        indicators.append({
            "id": ind_id,
            "name": name,
            "category": category,
            "unit": unit,
            "series": series,
            "source": f"https://api.worldbank.org/v2/country/ind/indicator (World Bank)",
        })

    return indicators


if __name__ == "__main__":
    run_economy_pipeline()
