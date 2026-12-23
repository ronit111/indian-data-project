"""
India Budget Data Pipeline — main entry point.

Stages:
  1. EXTRACT — Load the curated official figures (src/extract/budget/)
  2. TRANSFORM — Derive metrics, build viz structures
  3. VALIDATE — Pydantic model checks and cross-file invariants
  4. PUBLISH — Write JSON to public/data/
"""

import logging
import sys
from datetime import date

# Set up path so we can import our modules
sys.path.insert(0, str(__file__).rsplit("/src/", 1)[0])

from src.extract.curated import (
    BUDGET_YEARS,
    LATEST_BUDGET_YEAR,
    load_budget,
    load_income_tax,
)
from src.transform.derive import (
    SCHEME_CONTEXT,
    human_context,
    per_capita,
    per_capita_daily,
    percent_of_total,
    yoy_change,
)
from src.transform.sankey import build_sankey
from src.transform.treemap import build_treemap
from src.transform.budget_trends import build_budget_trends
from src.transform.budget_vs_actual import build_budget_vs_actual
from src.validate.schemas import (
    BudgetSummary,
    BudgetTrendsData,
    BudgetVsActualData,
    ExpenditureData,
    ExpenditureSharesData,
    ReceiptsData,
    SankeyData,
    SchemesData,
    StatewiseData,
    TaxSlabsData,
    TreemapData,
    YearIndex,
)
from src.validate.invariants import run_all_invariants
from src.publish.provenance import publish_provenance
from src.publish.writer import publish_all

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("pipeline")

STATEWISE_NOTE = (
    "Each state's share of central taxes, the largest transfer from the Centre. "
    "Union Territories, including Jammu & Kashmir and Delhi, have no share under "
    "the Finance Commission formula. Grants to states are not included."
)
MGNREGA_FUND_NOTE = (
    "Paid from the National Employment Guarantee Fund, so it is not counted in "
    "the ministry's own total"
)
# The published name of a head, where the scheme list uses a fuller one
SCHEME_NAMES = {"food-subsidy": "Food Subsidy (NFSA)"}
# Parts of a ministry that are not schemes
NOT_SCHEMES = {
    "defence-revenue", "defence-capital", "defence-pensions", "higher-education",
    "fertilizer-subsidy", "fuel-subsidy",
}
SHARE_NAMES = {
    "transfers-to-states": "Transfers to States",
    "interest-payments": "Interest Payments",
    "defence": "Defence",
    "subsidies": "Subsidies",
    "road-transport": "Roads & Highways",
    "railways": "Railways",
    "home-affairs": "Home Affairs",
    "rural-development": "Rural Development",
    "agriculture": "Agriculture",
    "education": "Education",
    "health": "Health",
}


def _crore(value: float | None) -> int | None:
    """Published figures are whole crore."""
    return None if value is None else round(value)


def build_budget(year: str) -> dict[str, dict]:
    """Every published file for one Budget, keyed by file name."""
    raw = load_budget(year)
    s = raw["summary"]
    total = s["totalExpenditure"]
    population = s["population"]
    capital = s["loanRecoveries"] + s["otherCapitalReceipts"]

    summary = {
        "year": year,
        "totalExpenditure": total,
        "totalReceipts": s["revenueReceipts"] + capital,
        "revenueReceipts": s["revenueReceipts"],
        "capitalReceipts": capital,
        "fiscalDeficit": s["fiscalDeficit"],
        "fiscalDeficitPercentGDP": s["fiscalDeficitPercentGDP"],
        "population": population,
        "perCapitaExpenditure": per_capita(total, population),
        "perCapitaDailyExpenditure": per_capita_daily(total, population),
        "gdp": s["gdp"],
        "lastUpdated": date.today().isoformat(),
        "source": raw["sources"][s["source"]]["url"],
    }

    # Receipts are published net of the states' share of each tax
    categories = []
    for r in raw["receipts"]:
        amount = _crore(r["gross"] - r["statesShare"])
        previous = (
            None if r["previousGross"] is None
            else _crore(r["previousGross"] - r["previousStatesShare"])
        )
        categories.append({
            "id": r["id"],
            "name": r["name"],
            "amount": amount,
            "percentOfTotal": percent_of_total(amount, total),
            "previousYear": previous,
            "yoyChange": yoy_change(amount, previous),
        })
    receipts = {
        "year": year,
        "total": sum(c["amount"] for c in categories),
        "note": "Taxes are net of the states' share.",
        "categories": categories,
    }

    ministries = []
    schemes = []
    for m in raw["ministries"]:
        amount = _crore(m["value"])
        ministries.append({
            "id": m["id"],
            "name": m["name"],
            "budgetEstimate": amount,
            "revisedEstimate": None,
            "actualExpenditure": None,
            "percentOfTotal": percent_of_total(amount, total),
            "yoyChange": yoy_change(m["value"], m["previous"]),
            "perCapita": per_capita(amount, population),
            "humanContext": human_context(m["id"], amount, population),
            "schemes": [
                {"id": x["id"], "name": x["name"], "amount": _crore(x["value"])}
                for x in m["schemes"]
            ],
        })
        schemes += [(x, m) for x in m["schemes"] if x["id"] not in NOT_SCHEMES]
    rural = next(m for m in raw["ministries"] if m["id"] == "rural-development")
    schemes += [(x, rural) for x in raw["unlistedSchemes"]]

    scheme_list = []
    for x, m in schemes:
        context = SCHEME_CONTEXT[x["id"]]
        if x in raw["unlistedSchemes"]:
            context = f"{context}. {MGNREGA_FUND_NOTE}"
        scheme_list.append({
            "id": x["id"],
            "name": SCHEME_NAMES.get(x["id"], x["name"]),
            "ministry": m["id"],
            "ministryName": m["name"].replace("Ministry of ", ""),
            "allocation": _crore(x["value"]),
            "previousYear": _crore(x["previous"]) or None,
            "yoyChange": yoy_change(x["value"], x["previous"]),
            "humanContext": context,
        })
    scheme_list.sort(key=lambda x: x["allocation"], reverse=True)

    states_total = raw["statewise"]["total"]
    return {
        "summary.json": summary,
        "receipts.json": receipts,
        "expenditure.json": {"year": year, "total": total, "ministries": ministries},
        "sankey.json": build_sankey(categories, ministries, total, year),
        "treemap.json": build_treemap(ministries, total, year),
        "statewise.json": {
            "year": year,
            "totalTransfers": round(states_total),
            "note": STATEWISE_NOTE,
            "states": [
                {
                    "id": x["id"],
                    "name": x["name"],
                    "transfer": _crore(x["value"]),
                    "perCapita": per_capita(x["value"], x["population"]),
                    "percentOfTotal": percent_of_total(x["value"], states_total),
                    "population": x["population"],
                }
                for x in sorted(raw["statewise"]["states"], key=lambda x: -x["value"])
            ],
        },
        "schemes.json": {"year": year, "schemes": scheme_list},
        "trends.json": build_budget_trends(year),
        "budget-vs-actual.json": build_budget_vs_actual(year),
    }


def build_expenditure_shares(expenditure: dict) -> dict:
    """Share of each rupee spent, for the tax calculator."""
    total = expenditure["total"]
    shares = [
        {
            "id": m["id"],
            "name": SHARE_NAMES[m["id"]],
            "percentOfExpenditure": percent_of_total(m["budgetEstimate"], total),
        }
        for m in sorted(expenditure["ministries"], key=lambda m: -m["budgetEstimate"])
    ]
    named = sum(m["budgetEstimate"] for m in expenditure["ministries"])
    shares.append({
        "id": "other",
        "name": "Everything Else",
        "percentOfExpenditure": percent_of_total(total - named, total),
    })
    return {"year": expenditure["year"], "shares": shares}


BUDGET_MODELS = {
    "summary.json": BudgetSummary,
    "receipts.json": ReceiptsData,
    "expenditure.json": ExpenditureData,
    "sankey.json": SankeyData,
    "treemap.json": TreemapData,
    "statewise.json": StatewiseData,
    "schemes.json": SchemesData,
    "trends.json": BudgetTrendsData,
    "budget-vs-actual.json": BudgetVsActualData,
}


def run_pipeline():
    outputs: dict[str, dict] = {}
    models = {}
    errors: list[str] = []

    for year in BUDGET_YEARS:
        logger.info(f"Union Budget {year}")
        files = build_budget(year)
        for name, data in files.items():
            outputs[f"budget/{year}/{name}"] = data
            models[f"budget/{year}/{name}"] = BUDGET_MODELS[name]
        errors += [f"{year}: {e}" for e in run_all_invariants(
            treemap=files["treemap.json"],
            expenditure=files["expenditure.json"],
            schemes=files["schemes.json"],
            receipts=files["receipts.json"],
            statewise=files["statewise.json"],
        )]

    tax = load_income_tax()
    if tax["financialYear"] != LATEST_BUDGET_YEAR:
        errors.append(f"Income tax rates are for {tax['financialYear']}, not {LATEST_BUDGET_YEAR}")
    outputs["tax-calculator/slabs.json"] = {k: v for k, v in tax.items() if k != "sources"}
    models["tax-calculator/slabs.json"] = TaxSlabsData
    outputs["tax-calculator/expenditure-shares.json"] = build_expenditure_shares(
        outputs[f"budget/{LATEST_BUDGET_YEAR}/expenditure.json"]
    )
    models["tax-calculator/expenditure-shares.json"] = ExpenditureSharesData
    outputs["years.json"] = {"years": BUDGET_YEARS, "latest": LATEST_BUDGET_YEAR}
    models["years.json"] = YearIndex

    for path, data in outputs.items():
        try:
            models[path](**data)
        except ValueError as e:
            errors.append(f"{path}: {e}")

    if errors:
        for err in errors:
            logger.error(err)
        sys.exit(1)

    paths = publish_all(outputs)
    logger.info(f"Published {len(paths)} files")

    # Provenance sidecar: recomputes integrity checks against the JSONs
    # just published; a failing check aborts the run (fail-closed).
    for year in BUDGET_YEARS:
        publish_provenance("budget", year)


if __name__ == "__main__":
    run_pipeline()
