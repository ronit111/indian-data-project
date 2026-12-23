"""The curated Budget figures must reconcile with each other and across years."""

import pytest

from src.extract.curated import BUDGET_YEARS, load_budget, load_budget_vs_actual, load_trends
from src.main import build_budget
from src.transform.budget_trends import build_budget_trends
from src.transform.sankey import build_sankey


@pytest.mark.parametrize("year", BUDGET_YEARS)
def test_every_figure_names_a_listed_source(year):
    raw = load_budget(year)
    figures = raw["receipts"] + raw["ministries"] + raw["unlistedSchemes"]
    figures += [s for m in raw["ministries"] for s in m["schemes"]]
    for f in figures:
        assert f["row"], f["id"]
        keys = f["source"] if isinstance(f["source"], list) else [f["source"]]
        assert all(k in raw["sources"] for k in keys), f["id"]


@pytest.mark.parametrize("year", BUDGET_YEARS)
def test_receipts_and_deficit_add_up_to_expenditure(year):
    raw = load_budget(year)
    s = raw["summary"]
    net = sum(r["gross"] - r["statesShare"] for r in raw["receipts"])
    assert abs(net - s["totalExpenditure"]) < 1.5
    assert abs(s["totalExpenditure"] - s["revenueReceipts"] - s["loanRecoveries"]
               - s["otherCapitalReceipts"] - s["fiscalDeficit"]) <= 2


@pytest.mark.parametrize("year", BUDGET_YEARS)
def test_states_share_of_taxes_matches_the_state_table(year):
    raw = load_budget(year)
    from_taxes = sum(r["statesShare"] for r in raw["receipts"])
    from_states = sum(s["value"] for s in raw["statewise"]["states"])
    assert len(raw["statewise"]["states"]) == 28
    assert abs(from_taxes - from_states) < 1
    assert abs(from_states - raw["statewise"]["total"]) < 1


def test_previous_year_column_equals_last_years_budget():
    """Budget 2026-27 reprints the 2025-26 estimates; both files must agree."""
    new = {m["id"]: m["previous"] for m in load_budget("2026-27")["ministries"]}
    old = {m["id"]: m["value"] for m in load_budget("2025-26")["ministries"]}
    assert new.keys() == old.keys()
    for key, value in old.items():
        assert abs(new[key] - value) < 1, key


def test_trends_cover_every_year_and_satisfy_the_deficit_identity():
    # build_budget_trends raises if any year breaks the identity
    series = build_budget_trends("2026-27")["series"]
    assert [s["year"][:4] for s in series] == [str(y) for y in range(2005, 2027)]
    assert [s["estimate"] for s in series[-3:]] == ["actual", "revised", "budget"]


def test_older_budget_does_not_leak_later_figures():
    old = build_budget("2025-26")
    assert old["trends.json"]["series"][-1]["year"] == "2025-26"
    assert old["trends.json"]["series"][-1]["estimate"] == "budget"
    for m in old["budget-vs-actual.json"]["ministries"]:
        last = m["history"][-1]
        assert last["year"] == "2025-26" and "re" not in last and "actual" not in last


def test_latest_ministry_estimates_agree_with_the_history_file():
    ids = {"defence": "defence", "railways": "railways", "home-affairs": "home-affairs",
           "education": "education", "health": "health", "agriculture": "agriculture",
           "rural-dev": "rural-development", "road-transport": "road-transport"}
    history = {m["id"]: m["history"] for m in load_budget_vs_actual()["ministries"]}
    for year in BUDGET_YEARS:
        budget = {m["id"]: m["value"] for m in load_budget(year)["ministries"]}
        for old, new in ids.items():
            be = next(h["be"] for h in history[old] if h["year"] == year)
            assert abs(be - budget[new]) < 1, (year, old)


def test_trend_sources_are_all_listed():
    data = load_trends()
    assert all(row["budget"] in data["sources"] for row in data["series"])


def test_sankey_rejects_gross_receipts():
    with pytest.raises(ValueError, match="miss total expenditure"):
        build_sankey([{"id": "tax", "name": "Tax", "amount": 200}], [], 100, "2026-27")
