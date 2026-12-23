"""
Builds trends.json: central government totals since 2005-06.

Every row is one column of Statement 1 in a Budget at a Glance. A year's
actuals come from the Budget two years later. The two most recent years have
no actuals yet, so each row states which kind of figure it is.
"""

from src.extract.curated import load_trends


def build_budget_trends(budget_year: str) -> dict:
    """Series as it stood in the given year's Budget."""
    data = load_trends()
    best: dict[str, dict] = {}
    for row in data["series"]:
        if row["budget"] > budget_year:
            continue
        current = best.get(row["year"])
        if current is None or row["budget"] > current["budget"]:
            best[row["year"]] = row

    series = []
    for year in sorted(best):
        row = best[year]
        receipts = row["revenueReceipts"] + row["loanRecoveries"] + row["otherCapitalReceipts"]
        gap = row["expenditure"] - receipts - row["fiscalDeficit"]
        if abs(gap) > 2:  # printed figures are rounded to a crore each
            raise ValueError(f"{year}: expenditure - receipts misses the deficit by {gap}")
        series.append({
            "year": year,
            "estimate": row["estimate"],
            "expenditure": row["expenditure"],
            "receipts": receipts,
            "fiscalDeficit": row["fiscalDeficit"],
            "fiscalDeficitPctGDP": row["fiscalDeficitPctGDP"],
            "revenueDeficitPctGDP": row["revenueDeficitPctGDP"],
        })
    return {
        "year": budget_year,
        "series": series,
        "source": "Budget at a Glance, Statement 1, Union Budgets 2007-08 to "
                  f"{budget_year} (indiabudget.gov.in)",
    }
