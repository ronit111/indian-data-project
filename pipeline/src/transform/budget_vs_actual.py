"""
Builds budget-vs-actual.json: ministry budget estimates, revised estimates
and actuals from Statement 3A of the Expenditure Profile.

For year Y the budget estimate is in Budget Y, the revised estimate in
Budget Y+1 and the actual in Budget Y+2.
"""

from src.extract.curated import load_budget_vs_actual


def _later(year: str, steps: int) -> str:
    start = int(year[:4]) + steps
    return f"{start}-{str(start + 1)[2:]}"


def build_budget_vs_actual(budget_year: str) -> dict:
    """History as it stood in the given year's Budget, largest ministry first."""
    ministries = []
    for m in load_budget_vs_actual()["ministries"]:
        history = []
        for h in m["history"]:
            if h["year"] > budget_year:
                continue
            entry = {"year": h["year"], "be": round(h["be"])}
            if "re" in h and _later(h["year"], 1) <= budget_year:
                entry["re"] = round(h["re"])
            if "actual" in h and _later(h["year"], 2) <= budget_year:
                entry["actual"] = round(h["actual"])
            history.append(entry)
        ministries.append({"id": m["id"], "name": m["name"], "history": history})
    ministries.sort(key=lambda m: m["history"][-1]["be"], reverse=True)
    return {
        "year": budget_year,
        "ministries": ministries,
        "source": "Expenditure Profile, Statement 3A, Union Budgets 2019-20 to "
                  f"{budget_year} (indiabudget.gov.in)",
    }
