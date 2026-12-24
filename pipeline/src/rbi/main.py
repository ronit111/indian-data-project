"""
RBI Data Pipeline — main entry point.

Stages:
  1. FETCH   — World Bank API + curated RBI policy data
  2. TRANSFORM — Build output schemas from raw data
  3. VALIDATE — Pydantic model checks
  4. PUBLISH — Write JSON to public/data/rbi/

Data sources:
  - World Bank Development Indicators (monetary, credit, external)
  - RBI website (rate decisions, repo rate, CRR, SLR)
  - MoSPI (latest month of consumer price inflation)
"""

import json
import logging
import sys
from datetime import date
from pathlib import Path

# Set up path so we can import our modules
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from src.rbi.sources.world_bank import fetch_multiple
from src.rbi.sources.rbi_handbook_economy import (
    fetch_interest_rates,
)
from src.rbi.transform.monetary_policy import (
    build_monetary_policy,
    published_decisions,
)
from src.rbi.sources.rbi_policy import read_policy
from src.rbi.site_text import update_site_text
from src.rbi.transform.liquidity import build_liquidity
from src.rbi.transform.credit import build_credit
from src.common.rbi_money import M3_LATEST_AS_OF, M3_SOURCE, m3_growth_series
from src.common.mospi_cpi_month import latest_month
from src.common.rbi_cpi import CPI_LATEST_MONTH, CPI_SOURCE, cpi_series
from src.common.rbi_exchange import EXCHANGE_SOURCE, exchange_series
from src.common.rbi_reserves import RESERVES_SOURCE, reserves_series
from src.rbi.transform.forex import build_forex
from src.rbi.validate.schemas import (
    CreditData,
    ForexData,
    LiquidityData,
    MonetaryPolicyData,
    RBIIndicator,
    RBIIndicatorsData,
    RBISummary,
    TimeSeriesPoint,
)
from src.publish.writer import PROJECT_ROOT, publish_all

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("rbi-pipeline")

SURVEY_YEAR = "2025-26"


def calendar_to_fiscal(cal_year: str) -> str:
    """Convert calendar year to Indian fiscal year string: '2020' -> '2020-21'."""
    y = int(cal_year)
    return f"{y}-{str(y + 1)[-2:]}"


def run_rbi_pipeline():
    logger.info("=" * 60)
    logger.info(f"RBI Data Pipeline — {SURVEY_YEAR}")
    logger.info("=" * 60)

    # ── Stage 1: FETCH ──────────────────────────────────────────
    # 1a. RBI Handbook (automated — fills WB gaps)
    logger.info("Stage 1: FETCH")
    logger.info("  1a. RBI Handbook of Statistics on Indian Economy")
    handbook_rates = fetch_interest_rates()

    # 1b. World Bank API
    logger.info("  1b. World Bank API")
    wb_data = fetch_multiple(
        [
            "broad_money_pct_gdp",
            "domestic_credit_pct_gdp",
            "private_credit_pct_gdp",
            "exchange_rate",
            "inflation_cpi",
            "lending_rate",
            "deposit_rate",
            "bank_branches",
        ],
        start_year=2000,
        end_year=2025,
    )

    for key, data in wb_data.items():
        logger.info(f"  {key}: {len(data)} data points")

    # ── Stage 2: TRANSFORM ──────────────────────────────────────
    logger.info("Stage 2: TRANSFORM")

    # 2a. Monetary Policy (curated RBI data, no WB dependency)
    # A run that cannot confirm the rate stops here, and the site keeps what it has
    policy = read_policy(*published_decisions(_published("monetary-policy")))
    monetary_data = build_monetary_policy(
        SURVEY_YEAR, policy["decisions"], policy["reviewed"], policy["rates"]["crr"])
    logger.info(f"  monetary-policy.json: {len(monetary_data['decisions'])} decisions")

    cpi_month = latest_month([m for m in (CPI_LATEST_MONTH, _published("summary").get("cpiMonth")) if m])
    logger.info(f"  Latest inflation month: {cpi_month['month']}, {cpi_month['value']}%")

    # 2b. Liquidity (World Bank broad money indicators)
    liquidity_data = build_liquidity(
        wb_data.get("broad_money_pct_gdp", []),
        SURVEY_YEAR,
    )

    # 2c. Credit (World Bank + Handbook Table 59 for lending/deposit rates)
    credit_data = build_credit(
        wb_data.get("domestic_credit_pct_gdp", []),
        wb_data.get("private_credit_pct_gdp", []),
        wb_data.get("lending_rate", []),
        wb_data.get("deposit_rate", []),
        SURVEY_YEAR,
        handbook_rates=handbook_rates,
    )

    # 2d. Forex (RBI end-March reserves + Handbook exchange rate)
    forex_data = build_forex(
        wb_data.get("exchange_rate", []),
        SURVEY_YEAR,
    )

    # 2e. Summary (hub page card — latest values from all sources)
    summary_data = _build_summary(wb_data, monetary_data, liquidity_data, forex_data, policy["rates"], cpi_month)
    logger.info("  summary.json: built from RBI + World Bank data")

    # 2f. Indicators (comprehensive collection for explorer page)
    indicators = _build_indicators(wb_data, monetary_data)
    indicators_data = {
        "year": SURVEY_YEAR,
        "indicators": indicators,
    }
    logger.info(f"  indicators.json: {len(indicators)} indicators")

    # ── Stage 3: VALIDATE ──────────────────────────────────────
    logger.info("Stage 3: VALIDATE")
    errors = []

    validations = [
        ("summary.json", RBISummary, summary_data),
        ("monetary-policy.json", MonetaryPolicyData, monetary_data),
        ("liquidity.json", LiquidityData, liquidity_data),
        ("credit.json", CreditData, credit_data),
        ("forex.json", ForexData, forex_data),
        ("indicators.json", RBIIndicatorsData, indicators_data),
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
        f"rbi/{SURVEY_YEAR}/summary.json": summary_data,
        f"rbi/{SURVEY_YEAR}/monetary-policy.json": monetary_data,
        f"rbi/{SURVEY_YEAR}/liquidity.json": liquidity_data,
        f"rbi/{SURVEY_YEAR}/credit.json": credit_data,
        f"rbi/{SURVEY_YEAR}/forex.json": forex_data,
        f"rbi/{SURVEY_YEAR}/indicators.json": indicators_data,
    }

    paths = publish_all(outputs)
    # Provenance sidecar: recomputes integrity checks against the
    # JSONs just published; a failing check aborts the run (fail-closed).
    from src.publish.provenance import publish_provenance
    publish_provenance("rbi", SURVEY_YEAR)
    update_site_text(summary_data, monetary_data)
    logger.info(f"Published {len(paths)} files")

    logger.info("=" * 60)
    logger.info("RBI pipeline complete!")
    logger.info("=" * 60)


def _published(name: str) -> dict:
    path = PROJECT_ROOT / "public" / "data" / "rbi" / SURVEY_YEAR / f"{name}.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def _build_summary(
    wb_data: dict,
    monetary_data: dict,
    liquidity_data: dict,
    forex_data: dict,
    rates: dict,
    cpi_month: dict,
) -> dict:
    """
    Build summary.json — a compact snapshot for the hub page card.

    Pulls the latest value from each data source. Falls back to None
    if World Bank data is unavailable for a given indicator.
    """
    # Latest full-year CPI average (RBI); the current month is published beside it
    cpi_year = cpi_series(wb_data.get("inflation_cpi", []))[-1]

    # Latest end-March reserves, the same series the forex chart shows
    reserves_latest = forex_data["reservesUSD"]["series"][-1]["value"]

    # Latest broad money growth, the same series the chart shows
    bm_latest = m3_growth_series()[-1]["value"]

    return {
        "year": SURVEY_YEAR,
        "repoRate": monetary_data["currentRate"],
        "repoRateDate": monetary_data["decisions"][0]["date"],  # newest first
        "stance": monetary_data["currentStance"],
        "crr": rates["crr"],
        "slr": rates["slr"],
        "cpiLatest": cpi_year["headline"],
        "cpiLatestYear": cpi_year["year"],
        "cpiMonth": cpi_month,
        "forexReservesUSD": reserves_latest,
        "broadMoneyGrowth": bm_latest,
        "broadMoneyGrowthAsOf": M3_LATEST_AS_OF,
        "lastUpdated": date.today().isoformat(),
        "source": "Reserve Bank of India, World Bank",
    }


def _build_indicators(
    wb_data: dict,
    monetary_data: dict,
) -> list[dict]:
    """
    Build the comprehensive indicators collection for the Explorer page.

    Each indicator gets a category tag: monetary, liquidity, credit, external.
    """
    indicators = []

    # ── Monetary category: repo rate series from curated decisions ──
    # Last rate set in each financial year (April to March), as the chart shows
    by_year = {}
    for d in sorted(monetary_data["decisions"], key=lambda x: x["date"]):
        y, m = int(d["date"][:4]), int(d["date"][5:7])
        by_year[y if m >= 4 else y - 1] = d["rate"]
    repo_yearly = []
    for y in range(min(by_year), max(by_year) + 1):
        # A year with no change keeps the rate in force
        rate = by_year.get(y, repo_yearly[-1]["value"] if repo_yearly else None)
        repo_yearly.append({"year": calendar_to_fiscal(y), "value": rate})

    indicators.append({
        "id": "repo_rate",
        "name": "Repo Rate",
        "category": "monetary",
        "unit": "%",
        "series": repo_yearly,
        "source": "RBI Monetary Policy Statements",
    })

    # ── CPI Inflation (monetary relevance) ──
    indicators.append({
        "id": "inflation_cpi",
        "name": "CPI Inflation (Annual)",
        "category": "monetary",
        "unit": "%",
        "series": [
            {"year": r["year"], "value": r["headline"]}
            for r in cpi_series(wb_data.get("inflation_cpi", []))
        ],
        "source": CPI_SOURCE,
    })

    # ── Liquidity category ──
    indicators.append({
        "id": "broad_money_growth",
        "name": "Broad Money Growth",
        "category": "liquidity",
        "unit": "%",
        "series": m3_growth_series(),
        "source": M3_SOURCE,
    })
    wb_indicator_configs_liquidity = [
        ("broad_money_pct_gdp", "Broad Money (% of GDP)", "liquidity", "% of GDP", "FM.LBL.BMNY.GD.ZS"),
    ]
    for wb_key, name, category, unit, wb_code in wb_indicator_configs_liquidity:
        raw = wb_data.get(wb_key, [])
        if not raw:
            continue
        indicators.append({
            "id": wb_key,
            "name": name,
            "category": category,
            "unit": unit,
            "series": [
                {"year": calendar_to_fiscal(p["year"]), "value": round(p["value"], 2)}
                for p in raw
            ],
            "source": f"World Bank {wb_code}",
        })

    # ── Credit category ──
    wb_indicator_configs_credit = [
        ("domestic_credit_pct_gdp", "Domestic Credit (% of GDP)", "credit", "% of GDP", "FS.AST.DOMS.GD.ZS"),
        ("private_credit_pct_gdp", "Private Credit (% of GDP)", "credit", "% of GDP", "FD.AST.PRVT.GD.ZS"),
        ("lending_rate", "Lending Interest Rate", "credit", "%", "FR.INR.LEND"),
        ("deposit_rate", "Deposit Interest Rate", "credit", "%", "FR.INR.DPST"),
        ("bank_branches", "Bank Branches per 100K Adults", "credit", "per 100K", "FB.CBK.BRCH.P5"),
    ]
    for wb_key, name, category, unit, wb_code in wb_indicator_configs_credit:
        raw = wb_data.get(wb_key, [])
        if not raw:
            continue
        indicators.append({
            "id": wb_key,
            "name": name,
            "category": category,
            "unit": unit,
            "series": [
                {"year": calendar_to_fiscal(p["year"]), "value": round(p["value"], 2)}
                for p in raw
            ],
            "source": f"World Bank {wb_code}",
        })

    # ── External category ──
    indicators.append({
        "id": "reserves_usd",
        "name": "Forex Reserves",
        "category": "external",
        "unit": "US$ billion",
        "series": reserves_series(),
        "source": RESERVES_SOURCE,
    })
    indicators.append({
        "id": "exchange_rate",
        "name": "Exchange Rate (INR/USD)",
        "category": "external",
        "unit": "INR per USD",
        "series": exchange_series(),
        "source": EXCHANGE_SOURCE,
    })

    return indicators


if __name__ == "__main__":
    run_rbi_pipeline()
