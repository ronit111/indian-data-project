"""Economy and RBI figures checked against the official tables on 24 December 2026."""

import json
from pathlib import Path

from src.common.rbi_cpi import cpi_series
from src.economy.sources.mospi import TARGET_GROUPS, _compute_fy_averages
from src.economy.transform.external import CAD_PCT_GDP
from src.rbi.transform.monetary_policy import CRR_HISTORY, REPO_RATE_DECISIONS

DATA = Path(__file__).resolve().parents[2] / "public" / "data"


def test_inflation_history_is_by_financial_year():
    # RBI Handbook Table 236. World Bank calendar years put the peak at 12.0 in 2010-11.
    rates = {r["year"]: r["headline"] for r in cpi_series()}
    assert rates["2009-10"] == 12.4 and rates["2010-11"] == 10.4
    assert max(rates, key=rates.get) == "2009-10"
    years = [int(y[:4]) for y in rates]
    assert years == list(range(2000, years[-1] + 1))


def test_economy_and_rbi_pages_publish_the_same_inflation():
    economy = json.loads((DATA / "economy/2025-26/inflation.json").read_text())["series"]
    rbi = json.loads((DATA / "rbi/2025-26/indicators.json").read_text())["indicators"]
    rbi_cpi = next(i for i in rbi if i["id"] == "inflation_cpi")["series"]
    assert {r["period"]: r["cpiHeadline"] for r in economy} == {r["year"]: r["value"] for r in rbi_cpi}


def test_yearly_category_inflation_is_the_rise_in_the_average_index():
    key = next(iter(TARGET_GROUPS))
    def year(first, index, rate):
        months = [f"{first}-{m:02d}" for m in range(4, 13)] + [f"{first + 1}-{m:02d}" for m in range(1, 4)]
        return {m: {key: {"index": index, "inflation": rate}} for m in months}
    assert _compute_fy_averages(year(2020, 107.0, 9.0), year(2019, 100.0, 1.0))[key] == 7.0
    assert _compute_fy_averages(year(2020, None, 9.0), year(2019, 100.0, 1.0))[key] == 9.0


def test_food_category_equals_rbi_food_inflation():
    data = json.loads((DATA / "economy/2025-26/inflation.json").read_text())
    rbi = {r["period"]: r["cpiFood"] for r in data["series"]}
    food = next(c for c in data["cpiByCategory"] if c["division"] == "01")["series"]
    assert len(food) >= 11
    assert all(p["value"] == rbi[p["period"]] for p in food)


def test_policy_history():
    stance = {d["date"]: d["stance"] for d in REPO_RATE_DECISIONS}
    assert stance["2022-05-04"].startswith("Accommodative")  # withdrawal came in June 2022
    assert stance["2025-04-09"] == "Accommodative" and stance["2025-06-06"] == "Neutral"
    assert {c["year"]: c["value"] for c in CRR_HISTORY}["2019-20"] == 3.0  # cut on 28 March 2020
    assert CAD_PCT_GDP["2019-20"] == -0.8


def test_each_repo_change_leads_to_the_next_rate():
    rows = sorted(REPO_RATE_DECISIONS, key=lambda d: d["date"])
    for before, after in zip(rows, rows[1:]):
        assert round(before["rate"] + after["change"], 2) == after["rate"], after["date"]
