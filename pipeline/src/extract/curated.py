"""
Loads the curated Union Budget figures in src/extract/budget/.

Each file lists its official sources (title, URL, SHA-256 of the PDF read,
retrieval date) and tags every figure with the table and row it came from.
The numbers were read by script from the text of those PDFs and checked
against the tables' own printed totals. The one exception is the 2025-26 GDP
figure, which is missing from the PDF's text layer and was read off the page.
Nothing here is estimated or carried forward.
"""

import json
from pathlib import Path

BUDGET_DIR = Path(__file__).parent / "budget"

BUDGET_YEARS = ["2026-27", "2025-26"]  # newest first
LATEST_BUDGET_YEAR = BUDGET_YEARS[0]


def _load(name: str) -> dict:
    return json.loads((BUDGET_DIR / f"{name}.json").read_text(encoding="utf-8"))


def load_budget(year: str) -> dict:
    """One Budget: headline totals, receipts, ministries, schemes, states."""
    return _load(year)


def load_trends() -> dict:
    """Headline totals from every Budget at a Glance since 2007-08."""
    return _load("trends")


def load_budget_vs_actual() -> dict:
    """Ministry BE, RE and actuals from Statement 3A of eight Budgets."""
    return _load("budget-vs-actual")


def load_income_tax() -> dict:
    """Slabs, rebate, standard deduction, surcharge and cess."""
    return _load("income-tax")
